class CustomError extends Error {
  constructor(statusCode, message, errors = null) {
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
