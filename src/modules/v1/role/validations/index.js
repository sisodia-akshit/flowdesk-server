const { z } = require("zod");

const path = require("path");
const moduleName = path.basename(path.resolve(__dirname, ".."));

const permissionIdsSchema = z
    .array(z.uuid("Invalid permission ID"))
    .refine(
        (items) => new Set(items).size === items.length,
        "Duplicate permission IDs are not allowed"
    );

exports.createSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, `${moduleName} name must be at least 2 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`),
    description: z
        .string()
        .trim()
        .max(500, `${moduleName} description cannot exceed 500 characters`)
        .nullable()
        .optional(),
    organizationId: z.uuid("Invalid organization ID"),
    level: z
        .number()
        .int(`${moduleName} level must be an integer`)
        .min(0, `${moduleName} level cannot be negative`)
        .max(100, `${moduleName} level cannot exceed 100`),
    permissionIds: permissionIdsSchema.optional(),
});

exports.getSchema = z.object({
    search: z.string().trim().optional(),
    isActive: z
        .enum(["true", "false"])
        .optional(),
    isSystem: z
        .enum(["true", "false"])
        .optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    level: z.coerce.number().int().min(0).max(100).optional(),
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
        .enum(["name", "level", "createdAt", "updatedAt"])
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

exports.permissionParamSchema = z.object({
    id: z.uuid(`Invalid ${moduleName} ID`),
    permissionId: z.uuid("Invalid permission ID"),
});

exports.syncPermissionsSchema = z.object({
    permissionIds: permissionIdsSchema,
}).strict();

exports.updateSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, `${moduleName} name must be at least 2 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`)
        .optional(),
    description: z
        .string()
        .trim()
        .max(500, `${moduleName} description cannot exceed 500 characters`)
        .nullable()
        .optional(),
    level: z
        .number()
        .int(`${moduleName} level must be an integer`)
        .min(0, `${moduleName} level cannot be negative`)
        .max(100, `${moduleName} level cannot exceed 100`)
        .optional(),
    permissionIds: permissionIdsSchema.optional(),
}).strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );
