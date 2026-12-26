const pino = require("pino");
const path = require("path");
const getISTTimestamp = require("../shared/dateTime/getISTTimestamp");

const LOG_LEVEL = process.env.LOG_LEVEL || "info";
const RETENTION_DAYS = Math.max(
	1,
	Number(process.env.LOG_RETENTION_DAYS) || 7
);

// Log directory
const logDirectory = path.resolve(process.cwd(), "logs");

const transport = pino.transport({
	target: path.join(__dirname, "ist-roll-transport.js"),

	options: {
		file: path.join(logDirectory, "application"),
		maxSize: 100 * 1024 * 1024, //100mb limit per file
		retentionDays: RETENTION_DAYS,
	},
});


// Initialize logger
const logger = pino(
	{
		level: LOG_LEVEL,
		timestamp: getISTTimestamp,
		base: null,
		// base: {
		// 	environment: process.env.NODE_ENV || "development",
		// },
		redact: {
			paths: [
				"password",
				"otp",
				"otp_code",
				"req.headers.authorization",
				"req.headers.cookie",
				"accessToken",
				"refreshToken",
				"token",
			],
			censor: "[REDACTED]",
		},
	},
	transport
);

module.exports = logger;