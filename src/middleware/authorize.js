const CustomError = require("../shared/errors/CustomError");
const asyncErrorHandler = require("../shared/errors/asyncErrorHandler");

const authorize = (requiredPermission) => {
    return asyncErrorHandler(async (req, res, next) => {
        const permissions = req.user.permissions || [];
        if (!permissions.includes(requiredPermission)) {
            return next(
                new CustomError(
                    "You are not authorized to perform this action.",
                    403,
                )
            );
        }

        next();
    });
};

module.exports = authorize;