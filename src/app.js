const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const { requestLogger } = require("./monitoring");
const CustomError = require("./shared/errors/CustomError");
const globalErrorHandler = require("./shared/errors/globalErrorHandler");
const corsOptions = require("./shared/corsOptions");
const app = express();

let limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 1000,
    message: "Too many requests from this IP, please try again later.",
});
app.use(limiter);

if (process.env.NODE_ENV === 'development') {
    app.use(morgan("dev"));
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(requestLogger);

app.use("/api/v1", require("./modules/v1"));
app.all("/{*any}", (req, res, next) => next(new CustomError(`Cannot find ${req.originalUrl} on the server!`, 404)));
app.use(globalErrorHandler);

module.exports = app;