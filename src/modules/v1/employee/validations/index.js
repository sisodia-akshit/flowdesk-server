const { z } = require("zod");

const path = require("path");
const moduleName = path.basename(path.resolve(__dirname, ".."));

const businessUnitAssignmentSchema = z.object({
    businessUnitId: z.uuid("Invalid business unit ID"),
    isPrimary: z.boolean().default(false),
});

const businessUnitsSchema = z
    .array(businessUnitAssignmentSchema)
    .refine(
        (items) => new Set(items.map((item) => item.businessUnitId)).size === items.length,
        "Duplicate business units are not allowed"
    )
    .refine(
        (items) => items.filter((item) => item.isPrimary).length <= 1,
        "Only one business unit can be marked as primary"
    );

const roleIdsSchema = z
    .array(z.uuid("Invalid role ID"))
    .refine(
        (items) => new Set(items).size === items.length,
        "Duplicate role IDs are not allowed"
    );

exports.createSchema = z.object({
    userId: z.uuid("Invalid user ID"),
    organizationId: z.uuid("Invalid organization ID"),
    departmentId: z.uuid("Invalid department ID"),
    designationId: z.uuid("Invalid designation ID"),
    locationId: z.uuid("Invalid location ID"),
    roleIds: roleIdsSchema.optional(),
    reportingManagerId: z.uuid("Invalid reporting manager ID").nullable().optional(),
    workEmail: z.email("Invalid work email").trim().nullable().optional(),
    phone: z
        .string()
        .trim()
        .min(7, "Phone number must be at least 7 characters")
        .max(20, "Phone number cannot exceed 20 characters")
        .nullable()
        .optional(),
    joiningDate: z.coerce.date("Invalid joining date"),
    isOnboarded: z.boolean().optional(),
    businessUnits: businessUnitsSchema.optional(),
});

exports.getSchema = z.object({
    search: z.string().trim().optional(),
    isActive: z
        .enum(["true", "false"])
        .optional(),
    isOnboarded: z
        .enum(["true", "false"])
        .optional(),
    userId: z.uuid("Invalid user ID").optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    departmentId: z.uuid("Invalid department ID").optional(),
    designationId: z.uuid("Invalid designation ID").optional(),
    locationId: z.uuid("Invalid location ID").optional(),
    roleId: z.uuid("Invalid role ID").optional(),
    reportingManagerId: z.uuid("Invalid reporting manager ID").optional(),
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
        .enum(["code", "joiningDate", "createdAt", "updatedAt"])
        .default("createdAt"),
    sortOrder: z
        .enum(["asc", "desc"])
        .default("desc"),
});

exports.getOptionsSchema = z.object({
    search: z.string().trim().optional(),
    organizationId: z.uuid("Invalid organization ID").optional(),
    departmentId: z.uuid("Invalid department ID").optional(),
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

exports.roleParamSchema = z.object({
    id: z.uuid(`Invalid ${moduleName} ID`),
    roleId: z.uuid("Invalid role ID"),
});

exports.syncRolesSchema = z.object({
    roleIds: roleIdsSchema,
}).strict();

exports.updateSchema = z.object({
    departmentId: z.uuid("Invalid department ID").optional(),
    designationId: z.uuid("Invalid designation ID").optional(),
    locationId: z.uuid("Invalid location ID").optional(),
    roleIds: roleIdsSchema.optional(),
    reportingManagerId: z.uuid("Invalid reporting manager ID").nullable().optional(),
    workEmail: z.email("Invalid work email").trim().nullable().optional(),
    phone: z
        .string()
        .trim()
        .min(7, "Phone number must be at least 7 characters")
        .max(20, "Phone number cannot exceed 20 characters")
        .nullable()
        .optional(),
    joiningDate: z.coerce.date("Invalid joining date").optional(),
    isOnboarded: z.boolean().optional(),
    businessUnits: businessUnitsSchema.optional(),
}).strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );
