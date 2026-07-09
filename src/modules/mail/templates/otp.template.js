const otpTemplate = (otp) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width:600px">

      <h2>FlowDesk Verification</h2>

      <p>Your verification code is:</p>

      <h1>${otp}</h1>

      <p>This code expires in 10 minutes.</p>

      <p>If you didn't request this, you can ignore this email.</p>

    </div>
  `;
};

module.exports = otpTemplate;