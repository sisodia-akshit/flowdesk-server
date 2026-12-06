const CustomError = require("../shared/errors/CustomError");
const { verifyAccessToken } = require("../shared/jwt/jwt.service");

const USER_SERVICES = require("../modules/v1/users/services");
const authServices = require("../modules/v1/authentication/services");
const asyncErrorHandler = require("../shared/errors/asyncErrorHandler");

exports.signupAuthenticate = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) throw new CustomError("Please register before signup.", 400);

    const payload = verifyAccessToken(token);

    const registeredUser = await authServices.findById(payload.id);
    req.registeredUser = registeredUser;
    next();
});

exports.authenticate = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");

    if (!token) throw new CustomError("Authentication required.", 401);

    const payload = verifyAccessToken(token);

    const user = await USER_SERVICES.findById(payload.id);

    if (!user) throw new CustomError("User not found.", 401);
    if (!user.isActive) throw new CustomError("Account is inactive.", 403);

    req.user = user;

    next();
});
