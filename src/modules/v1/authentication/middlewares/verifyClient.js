const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const CustomError = require("../../../../shared/errors/CustomError");
const { verifyClientAccessToken } = require("../../../../shared/jwt");

const verifyClient = (...requiredScopes) => {
    return (req, res, next) => {
        try {
            const token =
                req.cookies?.refreshToken ||
                req.headers.authorization?.replace("Bearer ", "");

            if (!token) next(new CustomError("Authentication required.", 401));

            const decode = verifyClientAccessToken(token);

            if (new Date(decode.expires_at) <= new Date()) {
                throw new Error("Token expired.");
            }

            const scopes = decode.scopes || [];

            const hasRequiredScopes = requiredScopes.every(
                (scope) => scopes.includes(scope)
            );

            if (!hasRequiredScopes) {
                return res.status(403).json({
                    status: "failed",
                    message: "Insufficient permissions. Access denied."
                });
            }

            req.user = decode;
            next();

        } catch (error) {
            res.status(401).json({
                status: "failed",
                message: error.message || "Invalid or expired token."
            });
        }
    };
};

module.exports = verifyClient;