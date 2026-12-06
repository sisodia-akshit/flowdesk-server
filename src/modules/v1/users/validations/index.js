const { z } = require("zod");

const updateMeSchema = z.object({
    fullName: z.string().trim().email().optional(),
    avatar: z.file().optional(),
    isActive: z.boolean().optional(),
}).strict();

module.exports = {
    updateMeSchema
}