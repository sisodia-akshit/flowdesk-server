const authService = require("./auth.service");

const asyncErrorHandler = require("../../shared/errors/asyncErrorHandler");
const { accessCookieOptions, refreshCookieOptions } = require("../../utils/cookies");


const register = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.register(req.body);

    return res.status(201).json({
        status: "success",
        message: "OTP sent successfully.Please verify your email",
    });
});

const verifyOtp = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.verifyOtp(req.body);

    return res.status(201).json({
        status: "success",
        message: "Otp verified successfylly",
        data: result
    });
});
const resendOtp = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.resendOtp(req.body);

    return res.status(201).json({
        status: "success",
        message: "Otp resent successfylly",
    });
});
const login = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.login(req.body);

    res.cookie("accessToken", result.accessToken, accessCookieOptions);
    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(201).json({
        status: "success",
        message: "Login successful.",
        data: {
            user: result.user,
        }
    });
});

module.exports = {
    register,
    verifyOtp,
    resendOtp,
    login,
};