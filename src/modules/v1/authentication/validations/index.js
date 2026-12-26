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

// oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0 oauth 2.0
exports.registerScopeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Scope code must be at least 3 characters")
    .max(100, "Scope code cannot exceed 100 characters")
    .regex(
      /^[a-z]+:[a-z]+$/,
      "Scope code must follow resource:action format"
    ),

  description: z
    .string()
    .trim()
    .min(3, "Description must be at least 3 characters")
    .max(255, "Description cannot exceed 255 characters")
});
exports.updateScopeSchema = z.object({
  description: z
    .string()
    .trim()
    .min(3)
    .max(255)
}).strict();
exports.scopeIdSchema = z.object({
  id: z.string().uuid("Invalid scope ID")
});
exports.scopeListSchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
});

exports.registerClientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3)
    .max(150),

  scopes: z
    .array(z.string().uuid("Invalid scope ID"))
    .min(1, "At least one scope is required")
    .max(50)
});

exports.updateClientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3)
    .max(150)
    .optional(),

  status: z
    .enum(["ACTIVE", "REVOKED"])
    .optional(),

  scopes: z
    .array(z.string().uuid("Invalid scope ID"))
    .max(50)
    .optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

exports.generateTokenSchema = z.object({
  // grant_type: z.literal("client_credentials"),

  code: z
    .string()
    .min(1, "Client code is required"),

  secret: z
    .string()
    .min(1, "Client secret is required"),

});

exports.revokeTokenSchema = z.object({
  token: z
    .string()
    .min(1, "Token is required"),

  tokenType: z
    .enum(["access_token", "refresh_token"])
    .optional()
});