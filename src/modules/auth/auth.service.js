const prisma = require("../../config/prisma");
const bcrypt = require("bcrypt");

const CustomError = require("../../shared/errors/CustomError");

// Database Repositories 
const REGISTRATION = require("./auth.repository");
const USER = require("../users/user.repository");
const MAIL_SERVICES = require("../mail/mail.service");
const REFRESH_TOKEN = require("../refreshTokens/refreshToken.repository");

const slugify = require("../../utils/slug");
const { hashPassword, hashOtp, compareOtp, comparePassword, validatePassword, generateResetPasswordToken, hashResetPasswordToken } = require("../../utils/password");
const { generateOtp, getOtpExpiry } = require("../../utils/otp");
const { hasCooldownPassed } = require("../../utils/hasCooldownPassed");
const { sanitizeOrganization, sanitizeUser } = require("../../utils/sanitize");
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../../shared/jwt/jwt.service");
const { getTokenExpiry } = require("../../utils/date");
const { PASSWORD_RESET } = require("../passwordReset/repository");
const USER_SERVICES = require("../users/user.service");

const findByEmail = async (email) => {
    const existing = await REGISTRATION.findByEmail(email);
    if (!existing) throw new CustomError(404, "Email not found. Please register");
    return existing;
}
const findById = async (id) => {
    const existing = await REGISTRATION.findById(id);
    if (!existing) throw new CustomError(404, "User not found. Please register");
    return existing;
}

const register = async (payload) => {
    const user = await USER.findByEmail(payload.email);
    if (user) throw new CustomError(409, "User already exists with this email. Please login");

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);

    let result;
    const existing = await REGISTRATION.findByEmail(payload.email);
    if (existing) {
        if (!hasCooldownPassed(existing.lastOtpSentAt, Number(process.env.OTP_COOLDOWN_MINUTES))) {
            throw new CustomError(
                429,
                "Please wait "
                + process.env.OTP_COOLDOWN_MINUTES
                + " minutes before requesting another OTP."
            );
        }

        await REGISTRATION.update(existing.id, { otpAttempts: 0 });
        result = await REGISTRATION.update(existing.id, {
            fullName: payload.fullName,
            email: payload.email,
            otpHash,
            otpExpiresAt: getOtpExpiry(),
            lastOtpSentAt: new Date(),
            isOtpVerified: false,
            otpVerifiedAt: null,
            updatedAt: new Date(),
        })

    } else {

        result = await REGISTRATION.create({
            fullName: payload.fullName,
            email: payload.email,
            otpHash,
            otpExpiresAt: getOtpExpiry(),
            lastOtpSentAt: new Date(),
        });
    }

    try {
        await MAIL_SERVICES.sendOtp(payload.email, otp);
    } catch (err) {
        await REGISTRATION.remove(result.id);
        throw new CustomError(
            500,
            "Failed to send verification email."
        );
    }

    const accessToken = generateAccessToken({ id: result.id });

    return { accessToken };
};

const verifyOtp = async (payload, registeredUser) => {

    if (registeredUser.otpAttempts >= process.env.MAX_OTP_VERIFYING_ATTEMPTS) throw new CustomError(429, "Too many invalid OTP attempts. Please request a new OTP.");
    if (registeredUser.otpExpiresAt < new Date()) throw new CustomError(400, "Invalid OTP or expired");

    const isValidOtp = await compareOtp(payload.otp, registeredUser.otpHash);
    if (!isValidOtp) {
        await REGISTRATION.update(registeredUser.id, {
            otpAttempts: {
                increment: 1,
            },
        });
        throw new CustomError(400, "Invalid OTP or expired");
    }

    await REGISTRATION.update(registeredUser.id, {
        isOtpVerified: true,
        otpVerifiedAt: new Date(),
        updatedAt: new Date(),
    });
    const accessToken = generateAccessToken({ id: registeredUser.id });

    return { accessToken };
}

const signup = async (payload, registeredUser) => {
    if (!registeredUser.isOtpVerified) throw new CustomError(400, "Please verify before signup.");
    if (hasCooldownPassed(registeredUser.otpVerifiedAt, Number(process.env.OTP_VERIFY_WINDOW))) {
        throw new CustomError(400, "Signup timeout. Please verify again");
    }

    validatePassword(payload.password);

    const isAlreadyExist = await USER.findByEmail(registeredUser.email);
    if (isAlreadyExist) throw new CustomError(409, "User already exists with this email. Please login");

    const passwordHash = await hashPassword(payload.password);
    let user;
    let accessToken;
    let refreshToken;

    await prisma.$transaction(async (tx) => {

        user = await USER.create({
            fullName: registeredUser.fullName,
            email: registeredUser.email,
            password: passwordHash,
            isEmailVerified: true,
        }, tx);

        accessToken = generateAccessToken({ id: user.id });
        refreshToken = generateRefreshToken({ id: user.id })

        await REFRESH_TOKEN.create({
            userId: user.id,
            token: refreshToken,
            expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
        }, tx)

        await REGISTRATION.remove(registeredUser.id, tx);
    });



    return {
        accessToken,
        refreshToken,
        user: sanitizeUser(user),
    }
}

const resendOtp = async (registeredUser) => {

    if (!hasCooldownPassed(registeredUser.lastOtpSentAt, Number(process.env.OTP_COOLDOWN_MINUTES))) {
        throw new CustomError(
            429,
            "Please wait "
            + process.env.OTP_COOLDOWN_MINUTES
            + "minutes before requesting another OTP."
        );
    }

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);

    await REGISTRATION.update(registeredUser.id, {
        otpHash,
        otpExpiresAt: getOtpExpiry(),
        lastOtpSentAt: new Date(),
        otpAttempts: 0,
        isOtpVerified: false,
        otpVerifiedAt: null,
        updatedAt: new Date(),
    })

    try {
        await MAIL_SERVICES.sendOtp(registeredUser.email, otp);
    } catch (err) {
        await REGISTRATION.remove(registeredUser.id);
        throw new CustomError(500, "Failed to send verification email.");
    }
    return true
}
const login = async (payload) => {
    const existing = await USER.findByEmail(payload.email);
    if (!existing) throw new CustomError(401, "Invalid email or password");

    if (existing.lockedUntil && existing.lockedUntil > new Date()) throw new CustomError(429, "Account is temporarily locked. Please try again later.");

    const isValidPassword = await comparePassword(payload.password, existing.password);
    if (!isValidPassword) {
        const attempts = existing.loginAttempts + 1;

        if (attempts >= Number(process.env.MAX_LOGIN_ATTEMPTS)) {
            await USER.update(existing.id, {
                loginAttempts: 0,
                lockedUntil: new Date(Date.now() + process.env.ACCOUNT_LOCK_MINUTES * 60 * 1000),
            });
            throw new CustomError(400, "Too many login attempts. Please try again after sometime.");
        }
        await USER.update(existing.id, {
            loginAttempts: {
                increment: 1,
            },
        });
        throw new CustomError(401, "Invalid email or password");
    }

    const accessToken = generateAccessToken({ id: existing.id })
    const refreshToken = generateRefreshToken({ id: existing.id })

    await prisma.$transaction(async (tx) => {
        await USER.update(existing.id, {
            loginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
            isActive: true
        }, tx);

        await REFRESH_TOKEN.create({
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

const refresh = async (refreshToken) => {
    if (!refreshToken) throw new CustomError(404, "Refresh token not found.");;
    if (!verifyRefreshToken(refreshToken)) throw new CustomError(401, "Invalid refresh token.");

    const existing = await REFRESH_TOKEN.findByToken(refreshToken);
    if (!existing) throw new CustomError(401, "Invalid refresh token.");

    if (existing.revokedAt) throw new CustomError(401, "Refresh token has been revoked.");
    if (existing.expiresAt < new Date()) throw new CustomError(401, "Refresh token has expired.");

    const accessToken = generateAccessToken({ id: existing.userId })
    refreshToken = generateRefreshToken({ id: existing.userId })

    await REFRESH_TOKEN.update(existing.id, {
        token: refreshToken,
        expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
    });

    return {
        accessToken,
        refreshToken
    }
};

const forget = async (payload) => {
    const existing = await USER.findByEmail(payload.email);
    if (!existing) return;

    const resetToken = generateResetPasswordToken();
    const tokenHash = hashResetPasswordToken(resetToken);
    const resetExpiresMs = Number(process.env.PASSWORD_RESET_EXPIRES) || 10 * 60 * 1000;
    const expiresAt = new Date(Date.now() + resetExpiresMs);

    const existingToken = await PASSWORD_RESET.findByUserId(existing.id);
    if (existingToken) {
        await PASSWORD_RESET.update(existingToken.id, {
            tokenHash,
            expiresAt,
            isUsed: false,
            updatedAt: new Date(),
        });
    } else {
        await PASSWORD_RESET.create({
            userId: existing.id,
            tokenHash,
            expiresAt,
        });
    }
    const resetLink = `${process.env.FRONTEND_URL}/auth/reset/${resetToken}`;
    try {
        await MAIL_SERVICES.sendResetToken(payload.email, resetLink);
    } catch (err) {
        throw new CustomError(
            500,
            "Failed to send password reset email."
        );
    }
};

const reset = async (resetToken, { password }) => {
    validatePassword(password);
    const tokenHash = hashResetPasswordToken(resetToken);
    const existingToken = await PASSWORD_RESET.findByToken(tokenHash);
    if (!existingToken || existingToken.isUsed) {
        throw new CustomError(400, "Invalid or expired reset link.");
    }
    if (new Date(existingToken.expiresAt).getTime() < Date.now()) {
        throw new CustomError(400, "Invalid or expired reset link.");
    }
    const passwordHash = await hashPassword(password);
    await prisma.$transaction(async (tx) => {
        await USER.updatePassword(existingToken.userId, passwordHash, tx);
        await PASSWORD_RESET.update(existingToken.id, {
            isUsed: true,
            usedAt: new Date(),
        }, tx);
    });
};

const logout = async (refreshToken) => {
    if (!refreshToken) return;
    if (!verifyRefreshToken(refreshToken)) return;

    const existing = await REFRESH_TOKEN.findByToken(refreshToken);
    if (!existing) return;

    await REFRESH_TOKEN.update(existing.id, {
        revokedAt: new Date(),
    });
};

module.exports = {
    register,
    verifyOtp,
    resendOtp,
    signup,
    login,
    logout,
    findByEmail,
    findById,
    refresh,
    forget,
    reset,
}