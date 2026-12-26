const SENSITIVE_FIELDS = [
	"password",
	"oldPassword",
	"newPassword",
	"confirmPassword",
	"token",
	"accessToken",
	"refreshToken",
	"authorization",
	"cookie",
	"otp",
	"otp_code",
	"aadhaar",
	"pan",
];

const sanitizeData = (data) => {
	if (!data) return data;

	if (Buffer.isBuffer(data)) {
		return "[BUFFER]";
	}

	if (typeof data === "string") {
		return data.length > 5000
			? data.substring(0, 5000) + "...[TRUNCATED]"
			: data;
	}

	if (Array.isArray(data)) {
		return data.map(sanitizeData);
	}

	if (typeof data === "object") {
		const sanitized = {};

		for (const [key, value] of Object.entries(data)) {
			const isSensitive = SENSITIVE_FIELDS.some(
				(field) => field.toLowerCase() === key.toLowerCase()
			);

			sanitized[key] = isSensitive
				? "[REDACTED]"
				: sanitizeData(value);
		}

		return sanitized;
	}

	return data;
};

module.exports = sanitizeData;