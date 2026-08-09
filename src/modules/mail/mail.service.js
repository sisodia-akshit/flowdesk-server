const { MAIL } = require("./mail.repository");
const otpTemplate = require("./templates/otp.template");
const resetPasswordTemplate = require("./templates/resetPassword.template");

const sendOtp = async (email, otp) => {
  if (process.env.NODE_ENV === 'development') return
  return MAIL.sendMail({
    to: email,
    subject: "Verify your FlowDesk account",
    html: otpTemplate(otp),
  });
};

const sendResetToken= async (email, resetLink) => {
  if (process.env.NODE_ENV === 'development') return
  return MAIL.sendMail({
    to: email,
    subject: "Verify your FlowDesk account",
    html: resetPasswordTemplate(resetLink),
  });
};

 const MAIL_SERVICES = {
  sendOtp,
  sendResetToken,
};

module.exports = MAIL_SERVICES