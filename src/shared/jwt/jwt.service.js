const jwt = require("jsonwebtoken");

const generateAccessToken = (payload) => {
    try {
        return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
            expiresIn: process.env.JWT_ACCESS_EXPIRES,
        });
    } catch (error) {
        console.error(error);
        throw new Error("Failed to generate Access Token");
    }
};

const generateRefreshToken = (payload) => {
    try {
        return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
            expiresIn: process.env.JWT_REFRESH_EXPIRES,
        });
    } catch (error) {
        console.error(error);
        throw new Error("Failed to generate Refresh Token");
    }
};

const verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (error) {
        console.error(error);
        throw new Error("Failed to verify Access Token");
    }
};

const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
        console.error(error);
        throw new Error("Failed to verify Refresh Token");
    }
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
};