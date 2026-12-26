const sanitizeData = require("./sanitizeData");

const MAX_LOG_BODY_LENGTH = 5000;
const sanitizeResponseBody = (chunk, res) => {
	if (chunk == null || typeof chunk === "function") {
		return null;
	}

	const contentType = String(res.getHeader("content-type") || "");

	let body = chunk;

	if (Buffer.isBuffer(body)) {
		if (
			!contentType.includes("json") &&
			!contentType.startsWith("text/")
		) {
			return "[BUFFER]";
		}

		body = body.toString("utf8");
	}

	// Parse JSON responses so sensitive properties can be redacted.
	if (typeof body === "string" && contentType.includes("json")) {
		try {
			body = JSON.parse(body);
		} catch {
			// Keep the original response if it isn't valid JSON.
		}
	}

	const sanitized = sanitizeData(body);

	const serialized = JSON.stringify(sanitized);

	if (serialized && serialized.length > MAX_LOG_BODY_LENGTH) {
		return serialized.substring(0, MAX_LOG_BODY_LENGTH) +
			"...[TRUNCATED]";
	}

	return sanitized;
};

module.exports = sanitizeResponseBody;