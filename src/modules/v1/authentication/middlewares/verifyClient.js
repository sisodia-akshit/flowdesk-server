const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const CustomError = require("../../../../shared/errors/CustomError");
const { verifyClientAccessToken } = require("../../../../shared/jwt");
const verifyClient = asyncErrorHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.headers.authorization?.replace("Bearer ", "");
    if (!token) next(new CustomError("Authentication required.", 401));

    const decoded = verifyClientAccessToken(token);
    console.log(decoded, "decoded")

    // Validate required scope
    const scopes = decoded.scopes || [];
    if (!scopes.includes("logs:read")) {
        return next(
            new CustomError("Insufficient permissions. Access denied.", 403)
        );
    }
    req.user = decoded;
    next();
});

module.exports = verifyClient;