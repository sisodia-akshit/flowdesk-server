const { z } = require("zod");

const path = require("path");
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.createSchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, `${moduleName} title must be at least 2 characters`)
        .max(100, `${moduleName} title cannot exceed 100 characters`),
    grade: z
        .string()
        .trim()
        .min(1, `${moduleName} grade cannot be empty`)
        .max(50, `${moduleName} grade cannot exceed 50 characters`)
        .nullable()
        .optional(),
    departmentId: z.uuid("Invalid department ID"),
});

exports.getSchema = z.object({
    search: z.string().trim().optional(),
    isActive: z
        .enum(["true", "false"])
        .optional(),
    departmentId: z.uuid("Invalid department ID").optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    grade: z.string().trim().optional(),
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
        .enum(["title", "grade", "createdAt", "updatedAt"])
        .default("createdAt"),
    sortOrder: z
        .enum(["asc", "desc"])
        .default("desc"),
});

exports.getOptionsSchema = z.object({
    search: z.string().trim().optional(),
    departmentId: z.uuid("Invalid department ID").optional(),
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
    title: z
        .string()
        .trim()
        .min(2, `${moduleName} title must be at least 2 characters`)
        .max(100, `${moduleName} title cannot exceed 100 characters`)
        .optional(),
    grade: z
        .string()
        .trim()
        .min(1, `${moduleName} grade cannot be empty`)
        .max(50, `${moduleName} grade cannot exceed 50 characters`)
        .nullable()
        .optional(),
}).strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );
