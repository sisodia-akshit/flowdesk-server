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