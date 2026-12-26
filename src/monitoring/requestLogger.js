const pinoHttp = require("pino-http");
const logger = require("./logger");
const sanitizeResponseBody = require("./utils/sanitizeResponseBody");
const sanitizeData = require("./utils/sanitizeData");

const RESPONSE_BODY = Symbol("responseBody");

const getRequestDetails = (req, res) => {
	const isError = res.statusCode >= 400;

	return {
		db: req.dbName || null,
		resType: res.getHeader("content-type") || "unknown",
		resSize: res.getHeader("content-length") || 0,
		...(isError && {
			body: sanitizeData(req.body),
			response: res[RESPONSE_BODY] ?? null,
		}),
	};
};

const pinoHttpMiddleware = pinoHttp({
	logger,

	customLogLevel: (req, res, err) => {
		if (err || res.statusCode >= 500) return "error";
		if (res.statusCode >= 400) return "warn";
		return "info";
	},

	// Handles successful responses and 4xx responses
	customSuccessObject: (req, res, loggableObject) => {
		return {
			...loggableObject,
			...getRequestDetails(req, res),
		};
	},

	// Handles failed 5xx responses
	customErrorObject: (req, res, err, loggableObject) => {
		return {
			...loggableObject,
			...getRequestDetails(req, res),
		};
	},

	serializers: {
		req(req) {
			return {
				method: req.method,
				url: req.url,
			};
		},
		res(res) {
			return {
				statusCode: res?.statusCode,
			};
		},
	},
});

const requestLogger = (req, res, next) => {
	const originalEnd = res.end;

	res.end = function (chunk, ...args) {
		if (
			res.statusCode >= 400 &&
			chunk != null &&
			typeof chunk !== "function"
		) {
			res[RESPONSE_BODY] = sanitizeResponseBody(chunk, res);
		}

		return originalEnd.call(this, chunk, ...args);
	};

	return pinoHttpMiddleware(req, res, next);
};

module.exports = requestLogger;