const prisma = require("../../config/prisma");

const bcrypt = require("bcrypt");

const mailService = require("../mail/mail.service");

const organizationRepository = require("../organizations/organization.repository");
const roleRepository = require("../roles/role.repository");
const userRepository = require("../users/user.repository");
const pendingRegistrationRepository = require("../pending-registrations/pending-registration.repository");
const refreshTokenRepository = require("../refreshTokens/refreshToken.repository");

const slugify = require("../../utils/slug");
const { hashPassword, hashOtp, compareOtp, comparePassword } = require("../../utils/password");
const { generateOtp, getOtpExpiry } = require("../../utils/otp");
const CustomError = require("../../shared/errors/CustomError");
const { hasCooldownPassed } = require("../../utils/hasCooldownPassed ");
const { sanitizeOrganization, sanitizeUser } = require("../../utils/sanitize");
const { generateAccessToken, generateRefreshToken } = require("../../shared/jwt/jwt.service");
const { getTokenExpiry } = require("../../utils/date");

const register = async (payload) => {

    let slug = payload?.organizationSlug
    if (!payload?.organizationSlug) slug = slugify(payload.organizationName);

    const existingOrganization = await organizationRepository.findBySlug(slug);
    if (existingOrganization) throw new CustomError(409, `Organization ${existingOrganization.name} already exists.`);

    const user = await userRepository.findByEmail(payload.email);
    if (user) throw new CustomError(409, "User already exists with this email. Please login");

    const passwordHash = await hashPassword(payload.password);

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);

    let result;
    const existing = await pendingRegistrationRepository.findByEmail(payload.email);
    if (existing) {
        if (!hasCooldownPassed(existing.lastOtpSentAt, 2)) throw new CustomError(429, "Please wait 2 minutes before requesting another OTP.");

        await pendingRegistrationRepository.update(existing.id, { otpAttempts: 0 });
        result = await pendingRegistrationRepository.update(existing.id, {
            organizationName: payload.organizationName,
            organizationSlug: slug,
            firstName: payload.firstName,
            lastName: payload.lastName,
            email: payload.email,
            passwordHash,
            otpHash,
            otpExpiresAt: getOtpExpiry(),
            lastOtpSentAt: new Date(),
        })

    } else {

        result = await pendingRegistrationRepository.create({
            organizationName: payload.organizationName,
            organizationSlug: slug,
            firstName: payload.firstName,
            lastName: payload.lastName,
            email: payload.email,
            passwordHash,
            otpHash,
            otpExpiresAt: getOtpExpiry(),
            lastOtpSentAt: new Date(),
        });
    }

    try {
        await mailService.sendOtp(payload.email, otp);
    } catch (err) {
        await pendingRegistrationRepository.remove(result.id);
        throw new CustomError(
            500,
            "Failed to send verification email."
        );
    }

    return result;
};

const verifyOtp = async (payload) => {
    const existing = await pendingRegistrationRepository.findByEmail(payload.email);
    if (!existing) throw new CustomError(404, "Email not found. Please register");

    if (existing.otpAttempts >= process.env.MAX_OTP_VERIFYING_ATTEMPTS) throw new CustomError(429, "Too many invalid OTP attempts. Please request a new OTP.");


    if (existing.otpExpiresAt < new Date()) throw new CustomError(400, "Invalid OTP or expired");

    const isValidOtp = await compareOtp(payload.otp, existing.otpHash);
    if (!isValidOtp) {
        await pendingRegistrationRepository.update(existing.id, {
            otpAttempts: {
                increment: 1,
            },
        });
        throw new CustomError(400, "Invalid OTP or expired");
    }

    await pendingRegistrationRepository.update(existing.id, { otpAttempts: 0 });
    return await signup(existing)
}

const signup = async (payload) => {
    const existingOrganization = await organizationRepository.findBySlug(payload.organizationSlug);
    if (existingOrganization) throw new CustomError(409, `Organization ${existingOrganization.name} already exists.`);

    const user = await userRepository.findByEmail(payload.email);
    if (user) throw new CustomError(409, "User already exists with this email. Please login");

    const result = await prisma.$transaction(async (tx) => {
        const organization =
            await organizationRepository.create({
                name: payload.organizationName,
                slug: payload.organizationSlug,
            }, tx);

        const ownerRole =
            await roleRepository.create({
                organizationId: organization.id,
                name: "Owner",
                isSystem: true,
            }, tx);

        const user =
            await userRepository.create({
                organizationId: organization.id,
                roleId: ownerRole.id,
                firstName: payload.firstName,
                lastName: payload.lastName,
                email: payload.email,
                password: payload.passwordHash,
                isEmailVerified: true,
            }, tx);

        return {
            organization: sanitizeOrganization(organization),
            user: sanitizeUser(user),
        }
    });

    await pendingRegistrationRepository.remove(payload.id);

    return result
}

const resendOtp = async (payload) => {
    const existing = await pendingRegistrationRepository.findByEmail(payload.email);
    if (!existing) throw new CustomError(404, "Email not found. Please register");

    if (!hasCooldownPassed(existing.lastOtpSentAt, 2)) throw new CustomError(429, "Please wait 2 minutes before requesting another OTP.");

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);

    await pendingRegistrationRepository.update(existing.id, {
        otpHash,
        otpExpiresAt: getOtpExpiry(),
        lastOtpSentAt: new Date(),
        otpAttempts: 0,
    })

    try {
        await mailService.sendOtp(payload.email, otp);
    } catch (err) {
        await pendingRegistrationRepository.remove(result.id);
        throw new CustomError(500, "Failed to send verification email.");
    }
    return true
}
const login = async (payload) => {
    const existing = await userRepository.findByEmail(payload.email);
    if (!existing) throw new CustomError(401, "Invalid email or password");

    if (existing.lockedUntil && existing.lockedUntil > new Date()) throw new CustomError(429, "Account is temporarily locked. Please try again later.");

    const isValidPassword = await comparePassword(payload.password, existing.password);
    if (!isValidPassword) {
        const attempts = existing.loginAttempts + 1;

        if (attempts >= process.env.MAX_LOGIN_ATTEMPTS) {
            await userRepository.update(existing.id, {
                loginAttempts: 0,
                lockedUntil: new Date(Date.now() + process.env.ACCOUNT_LOCK_MINUTES * 60 * 1000),
            });
            throw new CustomError(400, "Too many login attempts. Please try again after sometime.");
        }
        await userRepository.update(existing.id, {
            loginAttempts: {
                increment: 1,
            },
        });
        throw new CustomError(401, "Invalid email or password");
    }

    const accessToken = generateAccessToken({
        id: existing.id,
        organizationId: existing.organizationId,
        roleId: existing.roleId
    })
    const refreshToken = generateRefreshToken({
        id: existing.id,
        organizationId: existing.organizationId,
        roleId: existing.roleId
    })

    await prisma.$transaction(async (tx) => {
        await userRepository.update(existing.id, {
            loginAttempts: 0,
            lockedUntil: null,
            lastLogin: new Date(),
        }, tx);

        await refreshTokenRepository.create({
            userId: existing.id,
            token: refreshToken,
            expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
        }, tx)
    });

    return {
        user: sanitizeUser(existing),
        accessToken,
        refreshToken,
    }
}

module.exports = {
    register,
    verifyOtp,
    signup,
    resendOtp,
    login,
};