const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const services = require("../services");
const { accessCookieOptions, refreshCookieOptions, cookieOptions } = require("../utils/cookies");

exports.register = asyncErrorHandler(async (req, res, next) => {
    const result = await services.register(req.body);
    res.cookie("accessToken", result.accessToken, accessCookieOptions);

    return res.status(201).json({
        status: "success",
        message: "OTP sent successfully. Please check your email",
    });
});
exports.verifyOtp = asyncErrorHandler(async (req, res, next) => {
    const result = await services.verifyOtp(req.body, req.registeredUser);
    res.cookie("accessToken", result.accessToken, accessCookieOptions);

    return res.status(201).json({
        status: "success",
        message: "Otp verified successfylly",
    });
});
exports.resendOtp = asyncErrorHandler(async (req, res, next) => {
    const result = await services.resendOtp(req.registeredUser);

    return res.status(201).json({
        status: "success",
        message: "Otp resent successfylly",
    });
});
exports.signup = asyncErrorHandler(async (req, res, next) => {
    const result = await services.signup(req.body, req.registeredUser);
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
exports.login = asyncErrorHandler(async (req, res, next) => {
    const result = await services.login(req.body);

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
exports.refresh = asyncErrorHandler(async (req, res) => {
    const result = await services.refresh(req.session);

    res.cookie("accessToken", result.accessToken, accessCookieOptions);
    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(200).json({
        status: "success",
        message: "Tokens refreshed successfully.",
    });
});
exports.forget = asyncErrorHandler(async (req, res) => {
    await services.forget(req.body);

    return res.status(200).json({
        status: "success",
        message: "If an account exists, a reset link has been sent to the email.",
    });
});
exports.reset = asyncErrorHandler(async (req, res) => {
    const { token } = req.params;
    await services.reset(token, req.body);

    return res.status(200).json({
        status: "success",
        message: "Password reset successfully.",
    });
});
exports.logout = asyncErrorHandler(async (req, res) => {
    await services.logout(req.user);

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
        status: "success",
        message: "Logged out successfully.",
    });
});


// oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 
exports.registerScope = asyncErrorHandler(async (req, res, next) => {
    const result = await services.registerScope(req.body, req.user);

    return res.status(201).json({
        status: "success",
        message: "Scope registered successfully",
        result
    });
});
exports.getAllScopes = asyncErrorHandler(async (req, res, next) => {
    const result = await services.getAllScopes(req.params, req.user);

    return res.status(201).json({
        status: "success",
        result,
    });
});
exports.registerClient = asyncErrorHandler(async (req, res, next) => {
    const result = await services.registerClient(req.body, req.user);

    return res.status(201).json({
        status: "success",
        message: "Client registered successfully",
        result
    });
});
// exports.updateClient = asyncErrorHandler(async (req, res, next) => {
//     const result = await services.updateClient(req.body);

//     return res.status(201).json({
//         status: "success",
//         message: "Client's new Scope registered successfully",
//     });
// });
exports.generateClientTokens = asyncErrorHandler(async (req, res, next) => {
    const result = await services.generateClientTokens(req.body);
    res.cookie("accessToken", result.accessToken, accessCookieOptions);
    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(200).json({
        status: "success",
        message: "Tokens sent successfully.",
    });
});
exports.refreshClientTokens = asyncErrorHandler(async (req, res, next) => {
    const result = await services.refreshClientTokens(req.session);
    res.cookie("accessToken", result.accessToken, accessCookieOptions);

    return res.status(200).json({
        status: "success",
        message: "Tokens refreshed successfully.",
    });
});


