const prisma = require("../../../../config/prisma");
const CustomError = require("../../../../shared/errors/CustomError");
const bcrypt = require("../utils/bcrypt");
const crypto = require("../utils/crypto");

// Database Repositories 
const repositories = require("../repositories");
const USERS = require("../../users/repositories");
const MAIL_SERVICES = require("../../mail/mail.service");
const REFRESH_TOKEN = require("../../refreshTokens/refreshToken.repository");
const PASSWORD_RESET = require("../../passwordReset/repository");

const { generateOtp, getOtpExpiry } = require("../../../../utils/otp");
const { hasCooldownPassed } = require("../../../../utils/hasCooldownPassed");
const { sanitizeUser } = require("../../../../utils/sanitize");
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../../../../shared/jwt/jwt.service");
const { getTokenExpiry } = require("../../../../utils/date");

exports.findByEmail = async (email) => {
    const existing = await repositories.findByEmail(email);
    if (!existing) throw new CustomError("Email not found. Please register", 404);
    return existing;
}
exports.findById = async (id) => {
    const existing = await repositories.findById(id);
    if (!existing) throw new CustomError("User not found. Please register", 404);
    return existing;
}

exports.register = async (payload) => {
    const user = await USERS.findByEmail(payload.email);
    if (user) throw new CustomError("User already exists with this email. Please login", 409);

    const otp = generateOtp();
    const otpHash = await bcrypt.hashOtp(otp);

    let result;
    const existing = await repositories.findByEmail(payload.email);
    if (existing) {
        if (!hasCooldownPassed(existing.lastOtpSentAt, Number(process.env.OTP_COOLDOWN_MINUTES ?? 2))) {
            throw new CustomError(
                `Please wait ${process.env.OTP_COOLDOWN_MINUTES ?? 2} minutes before requesting another OTP.`,
                429,
            );
        }
        result = await repositories.update(existing.id, {
            fullName: payload.fullName,
            email: payload.email,
            otpAttempts: 0,
            otpHash,
            otpExpiresAt: getOtpExpiry(),
            lastOtpSentAt: new Date(),
            isOtpVerified: false,
            otpVerifiedAt: null,
            updatedAt: new Date(),
        })
    } else {
        result = await repositories.create({
            fullName: payload.fullName,
            email: payload.email,
            otpHash,
            otpExpiresAt: getOtpExpiry(),
            lastOtpSentAt: new Date(),
        });
    }

    try {
        await MAIL_SERVICES.sendOtpToEmail(payload.email, otp);
    } catch (error) {
        await repositories.remove(result.id);
        throw new CustomError(
            error.message ?? "Failed to send OTP."
        );
    }

    const accessToken = generateAccessToken({ id: result.id });

    return { accessToken };
};

exports.verifyOtp = async (payload, registeredUser) => {
    if (registeredUser.otpAttempts >= process.env.MAX_OTP_VERIFYING_ATTEMPTS ?? 5) {
        throw new CustomError("Too many invalid OTP attempts. Please request a new OTP.", 429);
    }
    if (registeredUser.otpExpiresAt < new Date()) {
        throw new CustomError("Invalid OTP or expired", 400);
    }

    const isValidOtp = await bcrypt.compareOtp(payload.otp, registeredUser.otpHash);
    if (!isValidOtp) {
        await repositories.update(registeredUser.id, {
            otpAttempts: {
                increment: 1,
            },
        });
        throw new CustomError("Invalid OTP or expired", 400);
    }

    await repositories.update(registeredUser.id, {
        isOtpVerified: true,
        otpVerifiedAt: new Date(),
        updatedAt: new Date(),
    });
    const accessToken = generateAccessToken({ id: registeredUser.id });

    return { accessToken };
}

exports.signup = async (payload, registeredUser) => {
    if (!registeredUser.isOtpVerified) {
        throw new CustomError("Please verify before signup.", 400);
    }
    if (
        hasCooldownPassed(registeredUser.otpVerifiedAt, Number(process.env.OTP_VERIFY_WINDOW ?? 1))
    ) {
        throw new CustomError("Signup timeout. Please verify again", 400);
    }

    const isAlreadyExist = await USERS.findByEmail(registeredUser.email);
    if (isAlreadyExist) {
        throw new CustomError("User already exists with this email. Please login", 409);
    }

    const passwordHash = await bcrypt.hashPassword(payload.password);
    let user;
    let accessToken;
    let refreshToken;

    await prisma.$transaction(async (tx) => {
        user = await USERS.create({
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

        await repositories.remove(registeredUser.id, tx);
    });


    return {
        accessToken,
        refreshToken,
        user: sanitizeUser(user),
    }
}

exports.resendOtp = async (registeredUser) => {

    if (
        !hasCooldownPassed(registeredUser.lastOtpSentAt, Number(process.env.OTP_COOLDOWN_MINUTES))
    ) {
        throw new CustomError(
            "Please wait "
            + process.env.OTP_COOLDOWN_MINUTES ?? 2
            + "minutes before requesting another OTP.",
            429
        );
    }

    const otp = generateOtp();
    const otpHash = await bcrypt.hashOtp(otp);

    await repositories.update(registeredUser.id, {
        otpHash,
        otpExpiresAt: getOtpExpiry(),
        lastOtpSentAt: new Date(),
        otpAttempts: 0,
        isOtpVerified: false,
        otpVerifiedAt: null,
        updatedAt: new Date(),
    })

    try {
        await MAIL_SERVICES.sendOtpToEmail(registeredUser.email, otp);
    } catch (error) {
        await repositories.remove(registeredUser.id);
        console.error(error)
        if (error instanceof CustomError) throw error;
        throw new CustomError("Failed to send OTP.", 500);
    }
    return true
}
exports.login = async (payload) => {
    const existing = await USERS.findByEmail(payload.email);
    if (!existing) throw new CustomError("Invalid email or password", 401);

    if (
        existing.lockedUntil
        && existing.lockedUntil > new Date()
    ) {
        throw new CustomError("Account is temporarily locked. Please try again later.", 429);
    };

    const isValidPassword = await bcrypt.comparePassword(payload.password, existing.password);
    if (!isValidPassword) {
        const attempts = existing.loginAttempts + 1;

        if (attempts >= Number(process.env.MAX_LOGIN_ATTEMPTS)) {
            await USERS.update(existing.id, {
                loginAttempts: 0,
                lockedUntil: new Date(Date.now() + process.env.ACCOUNT_LOCK_MINUTES * 60 * 1000),
            });
            throw new CustomError("Too many login attempts. Please try again after sometime.", 400);
        }
        await USERS.update(existing.id, {
            loginAttempts: {
                increment: 1,
            },
        });
        throw new CustomError("Invalid email or password", 401);
    }

    const accessToken = generateAccessToken({ id: existing.id })
    const refreshToken = generateRefreshToken({ id: existing.id })

    await prisma.$transaction(async (tx) => {
        await USERS.update(existing.id, {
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

exports.refresh = async (refreshToken) => {
    if (!refreshToken) throw new CustomError("Refresh token not found.", 404);;
    if (!verifyRefreshToken(refreshToken)) throw new CustomError("Invalid refresh token.", 401);

    const existing = await REFRESH_TOKEN.findByToken(refreshToken);
    if (!existing) throw new CustomError("Invalid refresh token.", 401);

    if (existing.revokedAt) throw new CustomError("Refresh token has been revoked.", 401);
    if (existing.expiresAt < new Date()) throw new CustomError("Refresh token has expired.", 401);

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

exports.forget = async (payload) => {
    const existing = await USERS.findByEmail(payload.email);
    if (!existing) return;

    const resetToken = crypto.generateResetPasswordToken();
    const tokenHash = crypto.hashResetPasswordToken(resetToken);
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
            "Failed to send password reset link.",
            500
        );
    }
};

exports.reset = async (resetToken, { password }) => {
    const tokenHash = hashResetPasswordToken(resetToken);
    const existingToken = await PASSWORD_RESET.findByToken(tokenHash);
    if (!existingToken || existingToken.isUsed) {
        throw new CustomError("Invalid or expired reset link.", 400);
    }
    if (new Date(existingToken.expiresAt).getTime() < Date.now()) {
        throw new CustomError("Invalid or expired reset link.", 400);
    }
    const passwordHash = await bcrypt.hashPassword(password);
    await prisma.$transaction(async (tx) => {
        await USERS.updatePassword(existingToken.userId, passwordHash, tx);
        await PASSWORD_RESET.update(existingToken.id, {
            isUsed: true,
            usedAt: new Date(),
        }, tx);
    });
};

exports.logout = async (refreshToken) => {
    if (!refreshToken) return;
    if (!verifyRefreshToken(refreshToken)) return;

    const existing = await REFRESH_TOKEN.findByToken(refreshToken);
    if (!existing) return;

    await REFRESH_TOKEN.update(existing.id, {
        revokedAt: new Date(),
    });
};