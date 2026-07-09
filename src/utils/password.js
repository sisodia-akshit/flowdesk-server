const bcrypt = require("bcrypt");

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

module.exports = {
  hashPassword,
  comparePassword,
  hashOtp,
  compareOtp,
};