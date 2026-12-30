const { z } = require("zod");

const path = require("path");
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.createSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, `${moduleName} name must be at least 2 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`),
    organizationId: z.uuid("Invalid organization ID"),
    businessUnitId: z.uuid("Invalid business unit ID").nullable().optional(),
});

exports.getSchema = z.object({
    search: z.string().trim().optional(),
    isActive: z
        .enum(["true", "false"])
        .optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    businessUnitId: z.uuid("Invalid business unit ID").optional(),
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
        .enum(["name", "createdAt", "updatedAt"])
        .default("createdAt"),
    sortOrder: z
        .enum(["asc", "desc"])
        .default("desc"),
});

exports.getOptionsSchema = z.object({
    search: z.string().trim().optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    businessUnitId: z.uuid("Invalid business unit ID").optional(),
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
        .min(2, `${moduleName} name must be at least 2 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`)
        .optional(),
    businessUnitId: z.uuid("Invalid business unit ID").nullable().optional(),
}).strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );
