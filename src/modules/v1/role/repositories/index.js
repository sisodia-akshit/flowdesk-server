const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

const roleDetailSelect = {
    id: true,
    name: true,
    description: true,
    level: true,
    organizationId: true,
    isSystem: true,
    isActive: true,
    createdBy: true,
    createdAt: true,
    updatedAt: true,
    organization: {
        select: {
            id: true,
            name: true,
        },
    },
    permissions: {
        select: {
            id: true,
            permissionId: true,
            permission: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                    module: true,
                    resource: true,
                    action: true,
                },
            },
        },
    },
};

exports.create = asyncHandler(async (data, tx = prisma) => {
    const { permissionIds, ...roleData } = data;

    return tx.role.create({
        data: {
            name: roleData.name,
            description: roleData.description ?? null,
            organizationId: roleData.organizationId,
            level: roleData.level,
            createdBy: roleData.createdBy,
            ...(permissionIds?.length && {
                permissions: {
                    create: permissionIds.map((permissionId) => ({
                        permissionId,
                    })),
                },
            }),
        },
        select: roleDetailSelect,
    });
});

exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        isActive,
        isSystem,
        organizationId,
        level,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
    } = query;

    const allowedSortFields = [
        "name",
        "level",
        "createdAt",
        "updatedAt",
    ];

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
        isDeleted: false,

        ...(isActive !== undefined && {
            isActive: isActive === "true" || isActive === true,
        }),
        ...(isSystem !== undefined && {
            isSystem: isSystem === "true" || isSystem === true,
        }),

        ...(organizationId && { organizationId }),
        ...(level !== undefined && { level: Number(level) }),

        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [data, totalRecords] = await tx.$transaction([
        tx.role.findMany({
            where,
            select: {
                id: true,
                name: true,
                description: true,
                level: true,
                organizationId: true,
                isSystem: true,
                isActive: true,
                createdBy: true,
                createdAt: true,
                updatedAt: true,
                organization: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        permissions: true,
                        employees: true,
                    },
                },
            },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx.role.count({ where }),
    ]);

    return {
        data,
        pagination: {
            totalRecords,
            currentPage: pageNumber,
            pageSize,
            totalPages: Math.ceil(totalRecords / pageSize),
            hasNextPage: pageNumber * pageSize < totalRecords,
            hasPreviousPage: pageNumber > 1,
        },
    };
});

exports.getAllOptions = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        organizationId,
        page = 1,
        limit = 10,
    } = query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
        isDeleted: false,
        isActive: true,
        ...(organizationId && { organizationId }),
        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    return tx.role.findMany({
        where,
        select: {
            id: true,
            name: true,
            level: true,
            isSystem: true,
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
        orderBy: {
            name: "asc",
        },
    });
});

exports.getById = asyncHandler(async (id, tx = prisma) => {
    return tx.role.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        select: roleDetailSelect,
    });
});

exports.getByIds = asyncHandler(async (ids, tx = prisma) => {
    return tx.role.findMany({
        where: {
            id: { in: ids },
            isDeleted: false,
        },
        select: {
            id: true,
            name: true,
            organizationId: true,
            isActive: true,
        },
    });
});

exports.getByIdIncludeDeleted = asyncHandler(async (id, tx = prisma) => {
    return tx.role.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            description: true,
            level: true,
            organizationId: true,
            isSystem: true,
            isActive: true,
            isDeleted: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
        },
    });
});

exports.findByUnique = asyncHandler(async ({ organizationId, name, excludeId }, tx = prisma) => {
    return tx.role.findFirst({
        where: {
            organizationId,
            name: { equals: name, mode: "insensitive" },
            ...(excludeId && { id: { not: excludeId } }),
        },
        select: {
            id: true,
            isDeleted: true,
        },
    });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
    const { permissionIds, ...roleData } = data;

    if (permissionIds === undefined) {
        return tx.role.update({
            where: {
                id,
                isDeleted: false,
            },
            data: roleData,
            select: roleDetailSelect,
        });
    }

    const runUpdate = async (client) => {
        await client.rolePermission.deleteMany({
            where: { roleId: id },
        });

        if (permissionIds.length > 0) {
            await client.rolePermission.createMany({
                data: permissionIds.map((permissionId) => ({
                    roleId: id,
                    permissionId,
                })),
            });
        }

        return client.role.update({
            where: {
                id,
                isDeleted: false,
            },
            data: roleData,
            select: roleDetailSelect,
        });
    };

    if (tx !== prisma) {
        return runUpdate(tx);
    }

    return prisma.$transaction(runUpdate);
});

exports.getRolePermissions = asyncHandler(async (roleId, tx = prisma) => {
    return tx.rolePermission.findMany({
        where: { roleId },
        select: {
            id: true,
            permissionId: true,
            createdAt: true,
            permission: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                    description: true,
                    module: true,
                    resource: true,
                    action: true,
                },
            },
        },
        orderBy: {
            permission: {
                code: "asc",
            },
        },
    });
});

exports.findRolePermission = asyncHandler(async (roleId, permissionId, tx = prisma) => {
    return tx.rolePermission.findUnique({
        where: {
            roleId_permissionId: {
                roleId,
                permissionId,
            },
        },
        select: {
            id: true,
        },
    });
});

exports.syncPermissions = asyncHandler(async (roleId, permissionIds, tx = prisma) => {
    const runSync = async (client) => {
        await client.rolePermission.deleteMany({
            where: { roleId },
        });

        if (permissionIds.length > 0) {
            await client.rolePermission.createMany({
                data: permissionIds.map((permissionId) => ({
                    roleId,
                    permissionId,
                })),
            });
        }

        return client.rolePermission.findMany({
            where: { roleId },
            select: {
                id: true,
                permissionId: true,
                createdAt: true,
                permission: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        description: true,
                        module: true,
                        resource: true,
                        action: true,
                    },
                },
            },
            orderBy: {
                permission: {
                    code: "asc",
                },
            },
        });
    };

    if (tx !== prisma) {
        return runSync(tx);
    }

    return prisma.$transaction(runSync);
});

exports.removePermission = asyncHandler(async (roleId, permissionId, tx = prisma) => {
    return tx.rolePermission.delete({
        where: {
            roleId_permissionId: {
                roleId,
                permissionId,
            },
        },
    });
});

exports.restore = asyncHandler(async (id, tx = prisma) => {
    return tx.role.update({
        where: {
            id,
            isDeleted: true,
        },
        data: {
            isDeleted: false,
            isActive: true,
        },
        select: roleDetailSelect,
    });
});
