const CustomError = require("../shared/errors/CustomError");

const authorize = (...roles) => {
    return (req, res, next) => {

        if (!roles.includes(req.user.role.name)) {
            return next(
                new CustomError(
                    403,
                    "You are not authorized to perform this action."
                )
            );
        }

        next();
    };
};

module.exports = authorize;