class CustomError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;

    this.status =
      this.statusCode >= 400 && this.statusCode < 500
        ? "fail"
        : "error";

    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = CustomError;
