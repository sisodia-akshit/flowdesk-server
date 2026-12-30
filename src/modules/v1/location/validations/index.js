const { z } = require("zod");

const path = require("path");
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.createSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, `${moduleName} name must be at least 3 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`),
    country: z
        .string()
        .trim()
        .min(1, `${moduleName} country is required`)
        .max(100, `${moduleName} country cannot exceed 100 characters`),
    state: z
        .string()
        .trim()
        .min(1, `${moduleName} state is required`)
        .max(100, `${moduleName} state cannot exceed 100 characters`),
    city: z
        .string()
        .trim()
        .min(1, `${moduleName} city is required`)
        .max(100, `${moduleName} city cannot exceed 100 characters`),
    organizationId: z.uuid("Invalid organization ID"),
});

exports.getSchema = z.object({
    search: z.string().trim().optional(),
    isActive: z
        .enum(["true", "false"])
        .optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    country: z.string().trim().optional(),
    state: z.string().trim().optional(),
    city: z.string().trim().optional(),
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
        .enum(["name", "country", "state", "city", "createdAt", "updatedAt"])
        .default("createdAt"),
    sortOrder: z
        .enum(["asc", "desc"])
        .default("desc"),
});

exports.getOptionsSchema = z.object({
    search: z.string().trim().optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),
    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(10),
});

exports.idParamSchema = z.object({
    id: z.uuid(`Invalid ${moduleName} ID`),
});

exports.updateSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, `${moduleName} name must be at least 3 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`)
        .optional(),
    country: z
        .string()
        .trim()
        .min(1, `${moduleName} country is required`)
        .max(100, `${moduleName} country cannot exceed 100 characters`)
        .optional(),
    state: z
        .string()
        .trim()
        .min(1, `${moduleName} state is required`)
        .max(100, `${moduleName} state cannot exceed 100 characters`)
        .optional(),
    city: z
        .string()
        .trim()
        .min(1, `${moduleName} city is required`)
        .max(100, `${moduleName} city cannot exceed 100 characters`)
        .optional(),
}).strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );