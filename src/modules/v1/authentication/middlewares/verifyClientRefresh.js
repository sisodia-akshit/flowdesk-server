const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const CustomError = require("../../../../shared/errors/CustomError");
const { verifyClientRefreshToken } = require("../../../../shared/jwt");

const verifyClientRefresh = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies.refreshToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) next(new CustomError("Refresh token required.", 401));
    const decoded = verifyClientRefreshToken(token);
    if (decoded.expiresAt < new Date()) next(new CustomError("Refresh token has expired.", 401));

    req.session = decoded;
    next();
});
module.exports = verifyClientRefresh;