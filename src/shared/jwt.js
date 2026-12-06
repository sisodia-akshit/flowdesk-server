const jwt = require("jsonwebtoken");
const accessSecret = process.env.JWT_ACCESS_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;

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
    return jwt.verify(token, accessSecret);

};
exports.verifyRefreshToken = (token) => {
    if (!refreshSecret) throw new Error("JWT_REFRESH_SECRET  is not configured");
    return jwt.verify(token, refreshSecret);
};