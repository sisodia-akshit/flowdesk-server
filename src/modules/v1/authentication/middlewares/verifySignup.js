const CustomError = require("../../../../shared/errors/CustomError");
const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const { verifyAccessToken } = require("../../../../shared/jwt");

const verifySignup = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");
    if (!token) next(new CustomError("Please register before signup.", 400));
    const decoded = verifyAccessToken(token);
    req.registeredUser = decoded;
    next();
});

module.exports = verifySignup;