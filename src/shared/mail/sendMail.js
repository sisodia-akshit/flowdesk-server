const transporter = require("./transporter");
const asyncHandler = require("../errors/asyncHandler");

exports.sendMail = asyncHandler(async ({ to, subject, html }) => {
  return transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    html,
  });
});