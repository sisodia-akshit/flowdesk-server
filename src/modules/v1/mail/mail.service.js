const asyncHandler = require("../../../shared/errors/asyncHandler");
const MAIL = require("./mail.repository");
const otpTemplate = require("./templates/otp.template");
const resetPasswordTemplate = require("./templates/resetPassword.template");

exports.sendOtpToEmail = asyncHandler(async (email, otp) => {
  if (process.env.NODE_ENV === 'development') return
  return MAIL.sendMail({
    to: email,
    subject: "Verify your email",
    html: otpTemplate(otp),
  });
});

exports.sendResetToken = asyncHandler(async (email, resetLink) => {
  if (process.env.NODE_ENV === 'development') return
  return MAIL.sendMail({
    to: email,
    subject: "Reset your Password",
    html: resetPasswordTemplate(resetLink),
  });
});
