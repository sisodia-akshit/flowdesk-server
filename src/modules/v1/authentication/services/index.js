const prisma = require("../../../../config/prisma");
const CustomError = require("../../../../shared/errors/CustomError");
const bcrypt = require("../utils/bcrypt");
const crypto = require("../utils/crypto");

// Database Repositories 
const REGISTRATION = require("../repositories/registration");
const SCOPE = require("../repositories/scope");
const CLIENT = require("../repositories/client");
const CLIENT_SCOPE = require("../repositories/clientScope");
const SESSION = require("../repositories/session");
const USERS = require("../../users/repositories");
const PASSWORD_RESET = require("../repositories/passwordReset");
const MAIL = require("../../../../shared/mail");

const { generateOtp, getOtpExpiry } = require("../../../../shared/otp");
const { hasCooldownPassed } = require("../utils/hasCooldownPassed");
const { sanitizeUser } = require("../../../../shared/sanitizeData");
const { generateAccessToken, generateRefreshToken, generateClientAccessToken, generateClientRefreshToken } = require("../../../../shared/jwt");
const { getTokenExpiry } = require("../utils/getTokenExpiry");

exports.register = async (payload) => {
    const user = await USERS.findByEmail(payload.email);
    if (user) throw new CustomError("User already exists with this email. Please login", 409);

    const otp = generateOtp();
    const otpHash = await bcrypt.hashOtp(otp);

    let result;
    const existing = await REGISTRATION.findByEmail(payload.email);
    if (existing) {
        const OTPLastSent = existing.lastOtpSentAt;
        const OTPCooldownTime = Number(process.env.OTP_COOLDOWN_MINUTES) || 2;
        if (!hasCooldownPassed(OTPLastSent, OTPCooldownTime)) {
            throw new CustomError(
                `Multiple registration attempt found! Plese try again later`,
                429,
            );
        }
        result = await REGISTRATION.update(existing.id, {
            full_name: payload.fullName,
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
        result = await REGISTRATION.create({
            fullName: payload.fullName,
            email: payload.email,
            otpHash,
            otpExpiresAt: getOtpExpiry(),
            lastOtpSentAt: new Date(),
        });
    }

    try {
        await MAIL.sendOtpToEmail(payload.email, otp);
    } catch (error) {
        await REGISTRATION.remove(result.id);
        throw new CustomError(
            error.message ?? "Failed to send OTP."
        );
    }

    const accessToken = generateAccessToken(result);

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
        await REGISTRATION.update(registeredUser.id, {
            otpAttempts: {
                increment: 1,
            },
        });
        throw new CustomError("Invalid OTP or expired", 400);
    }

    await REGISTRATION.update(registeredUser.id, {
        isOtpVerified: true,
        otpVerifiedAt: new Date(),
        updatedAt: new Date(),
    });
    const accessToken = generateAccessToken({
        id: registeredUser.id,
        email: registeredUser.email,
        fullName: registeredUser.fullName,
        isOtpVerified: true,
        otpVerifiedAt: new Date(),
    });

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

        const session = await SESSION.create({
            userId: user.id,
            expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
        }, tx)

        await REGISTRATION.remove(registeredUser.id, tx);

        accessToken = generateAccessToken(sanitizeUser(user));
        refreshToken = generateRefreshToken(session)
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
        await MAIL.sendOtpToEmail(registeredUser.email, otp);
    } catch (error) {
        await REGISTRATION.remove(registeredUser.id);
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

    let user;
    let session;

    await prisma.$transaction(async (tx) => {
        user = await USERS.update(existing.id, {
            loginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
            isActive: true
        }, tx);

        session = await SESSION.create({
            userId: existing.id,
            expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
        }, tx);

    });
    const accessToken = generateAccessToken(sanitizeUser(user));
    const refreshToken = generateRefreshToken(session);

    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
    }
}

exports.refresh = async (session) => {
    const existing = await SESSION.findById(session.id);
    if (existing.revokedAt) {
        await SESSION.updateMany(existing.userId, {
            revokedAt: new Date()
        })
        throw new CustomError("Previous session request found! Logging Out.", 401);
    };

    let newSession;
    let user;
    await prisma.$transaction(async (tx) => {
        await SESSION.update(existing.id, {
            revokedAt: new Date()
        }, tx)
        user = await USERS.findById(existing.userId, tx);
        if (!user || user.isDeleted) throw new CustomError("User not found or deleted.", 400);
        if (!user.isActive) throw new CustomError("User account deactivated.", 400);
        newSession = await SESSION.create({
            userId: user.id,
            expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
        }, tx);
    })

    const accessToken = generateAccessToken(sanitizeUser(user));
    const refreshToken = generateRefreshToken(newSession);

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
        await MAIL.sendResetToken(payload.email, resetLink);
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

exports.logout = async (user) => {
    const allSessions = await SESSION.findAllSessionByUserId(user.id);
    if (!existing) return;

    await Promise.all(
        allSessions.map(curr => {
            SESSION.update(curr.id, {
                revokedAt: new Date(),
            });
        })
    )

};


// OAuth 2.0 OAuth 2.0 OAuth 2.0 OAuth 2.0 OAuth 2.0 OAuth 2.0 OAuth 2.0 OAuth 2.0 OAuth 2.0
exports.registerScope = async (payload) => {
    await SCOPE.createScope(payload);
}
exports.getAllScopes = async (params, user) => {
    return await SCOPE.getAllScopes(params);
}
exports.registerClient = async (payload) => {
    const { name, scopes } = payload;
    const secret = crypto.generateClientSecret();
    const secretHash = await bcrypt.hashSecret(secret);

    let client;
    let resultScopes;
    await prisma.$transaction(async (tx) => {
        client = await CLIENT.createClient({
            code: crypto.generateClientCode(name),
            name,
            secretHash,
        }, tx);
        resultScopes = await Promise.all(
            scopes.map((scopeId) =>
                CLIENT_SCOPE.createClientScope({
                    clientId: client.id,
                    scopeId,
                }, tx)
            )
        );
    })
    return {
        ...client,
        scopes: resultScopes,
        secret
    }

}
const sanitizeClientData = (client) => {
    const scopes = client.scopes?.map(
        ({ scope }) => scope.code
    ) || [];

    return {
        id: client.id,
        code: client.code,
        name: client.name,
        expiresAt: client.expiresAt,
        scopes
    };
};
exports.generateClientTokens = async (payload) => {
    const { code, secret } = payload;
    const client = await CLIENT.getClientByCode(code);
    if (!client || client.isDeleted) throw new CustomError("Client not found or deleted.", 400);
    if (!client.isActive) throw new CustomError("Client account deactivated.", 400);
    
    const isValid = await bcrypt.compareSecret(secret, client.secretHash);
    if (!isValid) throw new CustomError("Invalid credentials.", 400);

    const session = await SESSION.create({
        clientId: client.id,
        expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
    });
    const resolverClient = sanitizeClientData(client)

    const accessToken = generateClientAccessToken(resolverClient);
    const refreshToken = generateClientRefreshToken(session);
    return {
        accessToken,
        refreshToken
    };
}
exports.refreshClientTokens = async (session) => {
    const existing = await SESSION.findById(session.id);
    if (existing.revokedAt) {
        await SESSION.updateMany(existing.clientId, {
            revokedAt: new Date()
        })
        throw new CustomError("Revoked session request found! Logging Out.", 401);
    };

    let newSession;
    let client;
    await prisma.$transaction(async (tx) => {
        await SESSION.update(existing.id, {
            revokedAt: new Date()
        }, tx)
        client = await CLIENT.findById(existing.clientId, tx);
        if (!client || client.isDeleted) throw new CustomError("Client not found or deleted.", 400);
        if (!client.isActive) throw new CustomError("Client account deactivated.", 400);
        newSession = await SESSION.create({
            clientId: client.id,
            expiresAt: getTokenExpiry(process.env.JWT_REFRESH_EXPIRES),
        }, tx);
    })
    const resolverClient = sanitizeClientData(client)
    const accessToken = generateClientAccessToken(resolverClient);
    const refreshToken = generateClientRefreshToken(newSession);
    return {
        accessToken,
        refreshToken
    };
}