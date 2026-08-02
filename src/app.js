const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const routes = require("./routes");
const CustomError = require("./shared/errors/CustomError");
const globalErrorHandler = require("./modules/error/error.controller");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", routes);
app.all("/{*any}", (req, res, next) => next(new CustomError(404, `Cannot find ${req.originalUrl} on the server!`)));
app.use(globalErrorHandler);

module.exports = app;