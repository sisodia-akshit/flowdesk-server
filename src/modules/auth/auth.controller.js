const authService = require("./auth.service");

const asyncErrorHandler = require("../../shared/errors/asyncErrorHandler");
const { accessCookieOptions, refreshCookieOptions, cookieOptions } = require("../../utils/cookies");


const register = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.register(req.body);
    res.cookie("accessToken", result.accessToken, accessCookieOptions);

    return res.status(201).json({
        status: "success",
        message: "OTP sent successfully. Please check your email",
    });
});

const verifyOtp = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.verifyOtp(req.body, req.registeredUser);
    res.cookie("accessToken", result.accessToken, accessCookieOptions);

    return res.status(201).json({
        status: "success",
        message: "Otp verified successfylly",
    });
});
const resendOtp = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.resendOtp(req.registeredUser);

    return res.status(201).json({
        status: "success",
        message: "Otp resent successfylly",
    });
});
const signup = asyncErrorHandler(async (req, res, next) => {
    const result = await authService.signup(req.body, req.registeredUser);
    res.cookie("accessToken", result.accessToken, accessCookieOptions);
    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(201).json({
        status: "success",
        message: "Signed up successfylly",
        data: {
            user: result.user,
        }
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

const refresh = asyncErrorHandler(async (req, res) => {
    const result = await authService.refresh(req.cookies.refreshToken);

    res.cookie("accessToken", result.accessToken, accessCookieOptions);
    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(200).json({
        status: "success",
        message: "Tokens refreshed successfully.",
    });
});
const forget = asyncErrorHandler(async (req, res) => {
    const result = await authService.forget(req.body);

    return res.status(200).json({
        status: "success",
        message: "Reset password link sent successfully. Please check your email.",
    });
});

const logout = asyncErrorHandler(async (req, res) => {
    await authService.logout(req.cookies.refreshToken);

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
        status: "success",
        message: "Logged out successfully.",
    });
});

module.exports = {
    register,
    verifyOtp,
    resendOtp,
    login,
    signup,
    refresh,
    forget,
    logout,
};