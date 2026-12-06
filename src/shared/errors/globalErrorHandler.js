const devErrors = (res, error) => {
    res.status(error.statusCode).json({
        status: error.status,
        message: error.message,
        errors: error.errors,
        stack: error.stack,
    });
};

const globalErrorHandler = (error, req, res, next) => {
    error.statusCode ||= 500;
    error.status ||= "error";

    if (process.env.NODE_ENV === "development") {
        devErrors(res, error);
    } else {
        res.status(error.statusCode).json({
            status: error.status,
            message: error.message || "Something went wrong. Please try again later",
        });
    }
};

module.exports = globalErrorHandler
