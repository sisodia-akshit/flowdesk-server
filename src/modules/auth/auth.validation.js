const { z } = require("zod");

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&])[A-Za-z\d@$!%*?#&]{8,}$/;

const registerSchema = z.object({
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

const verifyOtpSchema = z.object({
  otp: z.string().min(6, "OTP is required"),
});

const signupSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1, "Password is required"),
});
const forgetSchema = z.object({
  email: z.string().trim().email(),
});

module.exports = {
  registerSchema,
  verifyOtpSchema,
  signupSchema,
  loginSchema,
  forgetSchema,
};