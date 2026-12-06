const { z } = require("zod");

exports.registerSchema = z.object({
  // organizationName: z
  //   .string()
  //   .trim()
  //   .min(3, "Organization name must be at least 3 characters")
  //   .max(100),

  // organizationSlug: z
  //   .string()
  //   .trim()
  //   .toLowerCase()
  //   .regex(
  //     /^[a-z0-9-]+$/,
  //     "Slug can only contain lowercase letters, numbers and hyphens"
  //   ).optional(),

  fullName: z
    .string()
    .trim()
    .min(2)
    .max(50),

  email: z
    .string()
    .trim()
    .email(),

  // password: z
  //   .string()
  //   .regex(
  //     passwordRegex,
  //     "Password must contain uppercase, lowercase, number and special character"
  //   ),
});

exports.verifyOtpSchema = z.object({
  otp: z.string().min(6, "OTP is required"),
});

exports.signupSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must contain at least one special character"
    )
});

exports.loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1, "Password is required"),
});
exports.forgetSchema = z.object({
  email: z.string().trim().email(),
});
exports.resetSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must contain at least one special character"
    )
});
