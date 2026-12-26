const jwt = require("jsonwebtoken");
const CustomError = require("./errors/CustomError");
const accessSignupSecret = process.env.JWT_SIGNUP_ACCESS_SECRET;
const accessSecret = process.env.JWT_ACCESS_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;
const accessClientSecret = process.env.JWT_CLIENT_ACCESS_SECRET;
const refreshClientSecret = process.env.JWT_CLIENT_REFRESH_SECRET;

exports.generateSignupAccessToken = (payload) => {
    if (!accessSignupSecret) throw new Error("JWT_ACCESS_SECRET  is not configured");
    return jwt.sign(payload, accessSignupSecret, {
        expiresIn: process.env.JWT_ACCESS_EXPIRES ?? "15m",
    });

};
exports.verifySignupAccessToken = (token) => {
    if (!accessSignupSecret) throw new Error("JWT_ACCESS_SECRET  is not configured");
    try {
        return jwt.verify(token, accessSignupSecret);
    } catch (error) {
        throw new CustomError("Invalid or expired token", 401)
    }
};

exports.generateAccessToken = (payload) => {
    if (!accessSecret) throw new Error("JWT_ACCESS_SECRET  is not configured");
    return jwt.sign(payload, accessSecret, {
        expiresIn: process.env.JWT_ACCESS_EXPIRES ?? "15m",
    });
};
exports.generateRefreshToken = (payload) => {
    if (!refreshSecret) throw new Error("JWT_REFRESH_SECRET  is not configured");
    return jwt.sign(payload, refreshSecret, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES ?? "7d",
    });
};
exports.verifyAccessToken = (token) => {
    if (!accessSecret) throw new Error("JWT_ACCESS_SECRET  is not configured");
    try {
        return jwt.verify(token, accessSecret);
    } catch (error) {
        throw new CustomError("Invalid or expired token", 401)
    }
};
exports.verifyRefreshToken = (token) => {
    if (!refreshSecret) throw new Error("JWT_REFRESH_SECRET  is not configured");
    try {
        return jwt.verify(token, refreshSecret);
    } catch (error) {
        throw new CustomError("Invalid or expired token", 401)
    }
};

exports.generateClientAccessToken = (payload) => {
    if (!accessClientSecret) throw new Error("JWT_CLIENT_ACCESS_SECRET  is not configured");
    return jwt.sign(payload, accessClientSecret, {
        expiresIn: process.env.JWT_ACCESS_EXPIRES ?? "15m",
    });

};
exports.generateClientRefreshToken = (payload) => {
    if (!refreshClientSecret) throw new Error("JWT_CLIENT_REFRESH_SECRET  is not configured");
    return jwt.sign(payload, refreshClientSecret, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES ?? "7d",
    });
};
exports.verifyClientAccessToken = (token) => {
    if (!accessClientSecret) throw new Error("JWT_CLIENT_ACCESS_SECRET  is not configured");
    try {
        return jwt.verify(token, accessClientSecret);
    } catch (error) {
        throw new CustomError("Invalid or expired token", 401)
    }
};
exports.verifyClientRefreshToken = (token) => {
    if (!refreshClientSecret) throw new Error("JWT_CLIENT_REFRESH_SECRET  is not configured");
    try {
        return jwt.verify(token, refreshClientSecret);
    } catch (error) {
        throw new CustomError("Invalid or expired token", 401)
    }
};