const crypto = require("crypto");

exports.generateResetPasswordToken = () => {
    return crypto.randomBytes(32).toString("hex");
};
exports.hashResetPasswordToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

exports.generateClientSecret = () => {
    return crypto.randomBytes(32).toString("hex");
};
exports.generateClientCode = (clientName) => {
    const slug = clientName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "")
        .replace(/^_+|_+$/g, "");

    const uniqueSuffix = crypto.randomBytes(4).toString("hex");

    return `${slug}_${uniqueSuffix}`;

};

