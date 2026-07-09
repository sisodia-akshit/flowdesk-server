const nodemailer = require("nodemailer");

const otpTemplate = require("./templates/otp.template");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendMail = async ({ to, subject, html }) => {
  return await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    html,
  });
};

const sendOtp = async (email, otp) => {
  if (process.env.NODE_ENV === 'development') return
  return sendMail({
    to: email,
    subject: "Verify your FlowDesk account",
    html: otpTemplate(otp),
  });
};

module.exports = {
  sendMail,
  sendOtp
};