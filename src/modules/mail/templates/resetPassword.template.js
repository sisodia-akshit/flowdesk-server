const resetPasswordTemplate = (resetLink) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width:600px">

      <h2>FlowDesk Password Reset</h2>

      <p>We received a request to reset your password.</p>

      <p>Click the button below to create a new password:</p>

      <p>
        <a
          href="${resetLink}"
          style="
            display:inline-block;
            padding:12px 24px;
            background:#2563eb;
            color:#ffffff;
            text-decoration:none;
            border-radius:6px;
            font-weight:bold;
          "
        >
          Reset Password
        </a>
      </p>

      <p>Or copy and paste this link into your browser:</p>

      <p>
        <a href="${resetLink}">${resetLink}</a>
      </p>

      <p>This link will expire in <strong>15 minutes</strong>.</p>

      <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>

    </div>
  `;
};

module.exports = resetPasswordTemplate;