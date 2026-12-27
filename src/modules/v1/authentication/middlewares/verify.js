const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const CustomError = require("../../../../shared/errors/CustomError");
const { verifyAccessToken } = require("../../../../shared/jwt");

const verify = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) next(new CustomError("Authentication required.", 401));
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
});
module.exports = verify;