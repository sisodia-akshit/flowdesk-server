const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const CustomError = require("../../../../shared/errors/CustomError");
const { verifyRefreshToken } = require("../../../../shared/jwt");
const REFRESH = require("../repositories/refreshToken");

const verifyRefresh = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies.refreshToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) next(new CustomError("Refresh token required.", 401));
    const decoded = verifyRefreshToken(token);
    if (decoded.expiresAt < new Date()) next(new CustomError("Refresh token has expired.", 401));

    req.session = decoded;
    next();
});
module.exports = verifyRefresh;