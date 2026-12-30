const { z } = require("zod");

const path = require("path")
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.createSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, `${moduleName} must be at least 3 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`),
});

exports.updateSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, `${moduleName} name must be at least 3 characters`)
        .max(100, `${moduleName} name cannot exceed 100 characters`)
        .optional(),
}).strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );