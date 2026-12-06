const CustomError = require("../shared/errors/CustomError");
const { verifyAccessToken } = require("../shared/jwt");

const asyncErrorHandler = require("../shared/errors/asyncErrorHandler");
const { verifyToken, verifySignupToken } = require("../shared/verifyToken");

exports.signupAuthenticate = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) next(new CustomError("Please register before signup.", 400));
    req.registeredUser = verifySignupToken(token);
    next();
});

exports.authenticate = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) next(new CustomError("Authentication required.", 401));
    req.user = verifyToken(token);
    next();
});
