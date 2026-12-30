const { z } = require("zod");

const path = require("path");
const moduleName = path.basename(path.resolve(__dirname, ".."));

const codeRegex = /^[a-z0-9_-]+(:[a-z0-9_-]+){1,2}$/;

exports.createSchema = z.object({
    code: z
        .string()
        .trim()
        .toLowerCase()
        .min(3, `${moduleName} code must be at least 3 characters`)
        .max(100, `${moduleName} code cannot exceed 100 characters`)
        .regex(codeRegex, `${moduleName} code must follow resource:action or module:resource:action format`),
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
    module: z
        .string()
        .trim()
        .toLowerCase()
        .min(2, `${moduleName} module must be at least 2 characters`)
        .max(50, `${moduleName} module cannot exceed 50 characters`),
    resource: z
        .string()
        .trim()
        .toLowerCase()
        .min(2, `${moduleName} resource must be at least 2 characters`)
        .max(50, `${moduleName} resource cannot exceed 50 characters`),
    action: z
        .string()
        .trim()
        .toLowerCase()
        .min(2, `${moduleName} action must be at least 2 characters`)
        .max(50, `${moduleName} action cannot exceed 50 characters`),
});

exports.getSchema = z.object({
    search: z.string().trim().optional(),
    module: z.string().trim().toLowerCase().optional(),
    resource: z.string().trim().toLowerCase().optional(),
    action: z.string().trim().toLowerCase().optional(),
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
        .enum(["code", "name", "module", "resource", "action", "createdAt", "updatedAt"])
        .default("createdAt"),
    sortOrder: z
        .enum(["asc", "desc"])
        .default("desc"),
});

exports.getOptionsSchema = z.object({
    search: z.string().trim().optional(),
    module: z.string().trim().toLowerCase().optional(),
    resource: z.string().trim().toLowerCase().optional(),
    action: z.string().trim().toLowerCase().optional(),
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
    code: z
        .string()
        .trim()
        .toLowerCase()
        .min(3, `${moduleName} code must be at least 3 characters`)
        .max(100, `${moduleName} code cannot exceed 100 characters`)
        .regex(codeRegex, `${moduleName} code must follow resource:action or module:resource:action format`)
        .optional(),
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
    module: z
        .string()
        .trim()
        .toLowerCase()
        .min(2, `${moduleName} module must be at least 2 characters`)
        .max(50, `${moduleName} module cannot exceed 50 characters`)
        .optional(),
    resource: z
        .string()
        .trim()
        .toLowerCase()
        .min(2, `${moduleName} resource must be at least 2 characters`)
        .max(50, `${moduleName} resource cannot exceed 50 characters`)
        .optional(),
    action: z
        .string()
        .trim()
        .toLowerCase()
        .min(2, `${moduleName} action must be at least 2 characters`)
        .max(50, `${moduleName} action cannot exceed 50 characters`)
        .optional(),
}).strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );
