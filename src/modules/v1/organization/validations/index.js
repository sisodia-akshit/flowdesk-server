const { z } = require("zod");

exports.createOrganizationSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Organization name must be at least 3 characters")
        .max(100, "Organization name cannot exceed 100 characters"),

    legalName: z.string().trim().max(150).optional(),
    organizationType: z.string().trim().optional(),
    industry: z.string().trim().optional(),
});


exports.getOrganizationsSchema = z.object({
    search: z.string().trim().optional(),
    isActive: z
        .enum(["true", "false"])
        .optional(),
    organizationType: z.string().trim().optional(),
    industry: z.string().trim().optional(),
    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),
    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(10),
    sortBy: z
        .enum(["name", "code", "createdAt", "updatedAt"])
        .default("createdAt"),
    sortOrder: z
        .enum(["asc", "desc"])
        .default("desc"),
});

exports.updateOrganizationSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Organization name must be at least 3 characters")
        .max(100, "Organization name cannot exceed 100 characters")
        .optional(),

    legalName: z.string().trim().max(150).optional(),
    organizationType: z.string().trim().optional(),
    industry: z.string().trim().optional(),
}).strict("Only name, legalName, organizationType, and industry are allowed")
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );