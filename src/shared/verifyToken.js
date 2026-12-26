const UserModel = require("../modules/v1/users/repositories");
const registrationModel = require("../modules/v1/authentication/repositories/registration");

const CustomError = require("./errors/CustomError");
const { verifyAccessToken } = require("./jwt");

exports.verifyToken = async (token) => {
    const decoded = verifyAccessToken(token);
    // deactive user refresh token session & change accessJWT & restart server 
    // // const user = await UserModel.findById(decoded.id);
    // // if (!user) throw new CustomError("User not found!", 404);
    // // if (!user.isActive) throw new CustomError("Account is inactive.", 403);
    // // if (user.isDeleted) throw new CustomError("This account was deleted. Please contact admin.", 403);
    // // if (user.passwordChangedAt &&
    // //     Math.floor(new Date(user.passwordChangedAt).getTime() / 1000) > decoded.iat
    // // ) {
    // //     throw new CustomError("Password changed. Please login.", 401);
    // // }
    return decoded;
}

exports.verifySignupToken = async (token) => {
    const decoded = verifyAccessToken(token);
    const user = await registrationModel.findById(decoded.id);
    if (!user) throw new CustomError("User not registered", 404);
    if (user.isDeleted) throw new CustomError("User not registered", 403);
    if (!user.isOtpVerified) throw new CustomError("User not verified", 403);
    if (!user.otpVerifiedAt) throw new CustomError("User not verified", 403);
    if (
        Date.now() > new Date(user.otpVerifiedAt).getTime() + 10 * 60 * 1000
    ) {
        throw new CustomError("Registration Session Expired. Please verify again.", 401);
    }
    return user
}