const crypto = require("crypto");

const generateOtp = () => {
  if (process.env.NODE_ENV === "development") return "123456";
  return crypto.randomInt(100000, 999999).toString();
};

const getOtpExpiry = () => {
  return new Date(Date.now() + parseInt(process.env.OTP_EXPIRES));
};

module.exports = {
  generateOtp,
  getOtpExpiry,
};