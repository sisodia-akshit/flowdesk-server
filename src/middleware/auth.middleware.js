const CustomError = require("../shared/errors/CustomError");
const { verifyAccessToken } = require("../shared/jwt/jwt.service");

const userServices = require("../modules/users/user.service");
const authServices = require("../modules/auth/auth.service");

exports.signupAuthenticate = async (req, res, next) => {
    try {
        const token =
            req.cookies?.accessToken ||
            req.headers.authorization?.replace("Bearer ", "");

        if (!token) throw new CustomError(400, "Please register before signup.");

        const payload = verifyAccessToken(token);

        const registeredUser = await authServices.findById(payload.id);
        req.registeredUser = registeredUser;

        next();
    } catch (error) {
        next(error);
    }
};

exports.authenticate = async (req, res, next) => {
    try {
        const token =
            req.cookies?.accessToken ||
            req.headers.authorization?.replace("Bearer ", "");

        if (!token) throw new CustomError(401, "Authentication required.");

        const payload = verifyAccessToken(token);
        
        const user = await userServices.findById(payload.id);

        if (!user) throw new CustomError(401, "User not found.");
        if (!user.isActive) throw new CustomError(403, "Account is inactive.");

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};
