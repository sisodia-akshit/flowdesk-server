const bcrypt = require("bcrypt");
const crypto = require("crypto");
const CustomError = require("../shared/errors/CustomError");

const hashPassword = async (password) => {
  return bcrypt.hash(password, 12);
};

const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

const hashOtp = async (otp) => {
  return bcrypt.hash(otp, 10);
};

const compareOtp = async (otp, hash) => {
  return bcrypt.compare(otp, hash);
};

const validatePassword = (password) => {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]`~;]).{8,}$/;

  if (!passwordRegex.test(password)) {
    throw new CustomError(400, "Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character.");
  }

  return null;
};
const generateResetPasswordToken = () => {
  return crypto.randomBytes(32).toString("hex");

};
const hashResetPasswordToken = (resetToken) => {
  return crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
};

module.exports = {
  hashPassword,
  comparePassword,
  hashOtp,
  compareOtp,
  validatePassword,
  generateResetPasswordToken,
  hashResetPasswordToken,
};