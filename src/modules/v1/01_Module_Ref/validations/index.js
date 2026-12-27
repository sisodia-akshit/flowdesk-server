const { z } = require("zod");

exports.creatSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "name must be at least 3 characters")
        .max(100, "name cannot exceed 100 characters"),
});