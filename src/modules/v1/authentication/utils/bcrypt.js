const bcrypt = require("bcrypt");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.hashPassword = asyncHandler(async (password) => {
    return bcrypt.hash(password, 12);
});

exports.comparePassword = asyncHandler(async (password, hash) => {
    return bcrypt.compare(password, hash);
});

exports.hashSecret = asyncHandler(async (secret) => {
    return bcrypt.hash(secret, 14);
});

exports.compareSecret = asyncHandler(async (secret, hash) => {
    return bcrypt.compare(secret, hash);
});

exports.hashOtp = asyncHandler(async (otp) => {
    return bcrypt.hash(otp, 10);
});

exports.compareOtp = asyncHandler(async (otp, hash) => {
    return bcrypt.compare(otp, hash);
});