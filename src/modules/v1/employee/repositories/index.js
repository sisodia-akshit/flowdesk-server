const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

const employeeSelect = {
    id: true,
    code: true,
    workEmail: true,
    phone: true,
    userId: true,
    organizationId: true,
    departmentId: true,
    designationId: true,
    locationId: true,
    reportingManagerId: true,
    joiningDate: true,
    isOnboarded: true,
    isActive: true,
    createdBy: true,
    createdAt: true,
    updatedAt: true,
    user: {
        select: {
            id: true,
            fullName: true,
            email: true,
            avatar: true,
        },
    },
    organization: {
        select: {
            id: true,
            name: true,
        },
    },
    department: {
        select: {
            id: true,
            name: true,
        },
    },
    designation: {
        select: {
            id: true,
            title: true,
            grade: true,
        },
    },
    location: {
        select: {
            id: true,
            name: true,
            city: true,
            state: true,
            country: true,
        },
    },
    roles: {
        select: {
            id: true,
            roleId: true,
            role: {
                select: {
                    id: true,
                    name: true,
                    level: true,
                    isSystem: true,
                },
            },
        },
    },
    reportingManager: {
        select: {
            id: true,
            code: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                },
            },
        },
    },
    businessUnitAssignments: {
        select: {
            id: true,
            businessUnitId: true,
            isPrimary: true,
            businessUnit: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                },
            },
        },
    },
};

const employeeRoleSelect = {
    id: true,
    roleId: true,
    createdAt: true,
    role: {
        select: {
            id: true,
            name: true,
            description: true,
            level: true,
            isSystem: true,
            isActive: true,
            isDeleted: true,
        },
    },
};

exports.create = asyncHandler(async (data, tx = prisma) => {
    const { businessUnits, roleIds, ...employeeData } = data;

    return tx.employee.create({
        data: {
            code: employeeData.code,
            workEmail: employeeData.workEmail ?? null,
            phone: employeeData.phone ?? null,
            userId: employeeData.userId,
            organizationId: employeeData.organizationId,
            departmentId: employeeData.departmentId,
            designationId: employeeData.designationId,
            locationId: employeeData.locationId,
            reportingManagerId: employeeData.reportingManagerId ?? null,
            joiningDate: employeeData.joiningDate,
            isOnboarded: employeeData.isOnboarded ?? false,
            createdBy: employeeData.createdBy,
            ...(roleIds?.length && {
                roles: {
                    create: roleIds.map((roleId) => ({
                        roleId,
                    })),
                },
            }),
            ...(businessUnits?.length && {
                businessUnitAssignments: {
                    create: businessUnits.map((bu) => ({
                        businessUnitId: bu.businessUnitId,
                        isPrimary: bu.isPrimary ?? false,
                        createdBy: employeeData.createdBy,
                    })),
                },
            }),
        },
        select: employeeSelect,
    });
});

exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        isActive,
        isOnboarded,
        userId,
        organizationId,
        departmentId,
        designationId,
        locationId,
        roleId,
        reportingManagerId,
        businessUnitId,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
    } = query;

    const allowedSortFields = [
        "code",
        "joiningDate",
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
        ...(isOnboarded !== undefined && {
            isOnboarded: isOnboarded === "true" || isOnboarded === true,
        }),

        ...(userId && { userId }),
        ...(organizationId && { organizationId }),
        ...(departmentId && { departmentId }),
        ...(designationId && { designationId }),
        ...(locationId && { locationId }),
        ...(roleId && {
            roles: {
                some: { roleId },
            },
        }),
        ...(reportingManagerId && { reportingManagerId }),
        ...(businessUnitId && {
            businessUnitAssignments: {
                some: { businessUnitId },
            },
        }),

        ...(search && {
            OR: [
                { code: { contains: search, mode: "insensitive" } },
                { workEmail: { contains: search, mode: "insensitive" } },
                { phone: { contains: search, mode: "insensitive" } },
                { user: { fullName: { contains: search, mode: "insensitive" } } },
                { user: { email: { contains: search, mode: "insensitive" } } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [data, totalRecords] = await tx.$transaction([
        tx.employee.findMany({
            where,
            select: employeeSelect,
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx.employee.count({ where }),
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
        departmentId,
        page = 1,
        limit = 10,
    } = query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
        isDeleted: false,
        isActive: true,
        ...(organizationId && { organizationId }),
        ...(departmentId && { departmentId }),
        ...(search && {
            OR: [
                { code: { contains: search, mode: "insensitive" } },
                { user: { fullName: { contains: search, mode: "insensitive" } } },
                { user: { email: { contains: search, mode: "insensitive" } } },
            ],
        }),
    };

    return tx.employee.findMany({
        where,
        select: {
            id: true,
            code: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                },
            },
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
        orderBy: {
            code: "asc",
        },
    });
});

exports.getById = asyncHandler(async (id, tx = prisma) => {
    return tx.employee.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        select: employeeSelect,
    });
});

exports.getByIdIncludeDeleted = asyncHandler(async (id, tx = prisma) => {
    return tx.employee.findUnique({
        where: { id },
        select: {
            id: true,
            code: true,
            userId: true,
            organizationId: true,
            isActive: true,
            isDeleted: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
        },
    });
});

exports.findByUserAndOrg = asyncHandler(async ({ userId, organizationId }, tx = prisma) => {
    return tx.employee.findFirst({
        where: {
            userId,
            organizationId,
        },
        select: {
            id: true,
            isDeleted: true,
        },
    });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
    const { businessUnits, roleIds, updatedBy, ...employeeData } = data;

    if (businessUnits === undefined && roleIds === undefined) {
        return tx.employee.update({
            where: {
                id,
                isDeleted: false,
            },
            data: employeeData,
            select: employeeSelect,
        });
    }

    const runUpdate = async (client) => {
        if (roleIds !== undefined) {
            await client.employeeRole.deleteMany({
                where: { employeeId: id },
            });

            if (roleIds.length > 0) {
                await client.employeeRole.createMany({
                    data: roleIds.map((roleId) => ({
                        employeeId: id,
                        roleId,
                    })),
                });
            }
        }

        if (businessUnits !== undefined) {
            await client.employeeBusinessUnit.deleteMany({
                where: { employeeId: id },
            });

            if (businessUnits.length > 0) {
                await client.employeeBusinessUnit.createMany({
                    data: businessUnits.map((bu) => ({
                        employeeId: id,
                        businessUnitId: bu.businessUnitId,
                        isPrimary: bu.isPrimary ?? false,
                        createdBy: updatedBy,
                    })),
                });
            }
        }

        return client.employee.update({
            where: {
                id,
                isDeleted: false,
            },
            data: employeeData,
            select: employeeSelect,
        });
    };

    if (tx !== prisma) {
        return runUpdate(tx);
    }

    return prisma.$transaction(runUpdate);
});

exports.getEmployeeRoles = asyncHandler(async (employeeId, tx = prisma) => {
    return tx.employeeRole.findMany({
        where: { employeeId },
        select: employeeRoleSelect,
        orderBy: {
            role: {
                level: "desc",
            },
        },
    });
});

exports.findEmployeeRole = asyncHandler(async (employeeId, roleId, tx = prisma) => {
    return tx.employeeRole.findUnique({
        where: {
            employeeId_roleId: {
                employeeId,
                roleId,
            },
        },
        select: {
            id: true,
        },
    });
});

exports.syncRoles = asyncHandler(async (employeeId, roleIds, tx = prisma) => {
    const runSync = async (client) => {
        await client.employeeRole.deleteMany({
            where: { employeeId },
        });

        if (roleIds.length > 0) {
            await client.employeeRole.createMany({
                data: roleIds.map((roleId) => ({
                    employeeId,
                    roleId,
                })),
            });
        }

        return client.employeeRole.findMany({
            where: { employeeId },
            select: employeeRoleSelect,
            orderBy: {
                role: {
                    level: "desc",
                },
            },
        });
    };

    if (tx !== prisma) {
        return runSync(tx);
    }

    return prisma.$transaction(runSync);
});

exports.removeRole = asyncHandler(async (employeeId, roleId, tx = prisma) => {
    return tx.employeeRole.delete({
        where: {
            employeeId_roleId: {
                employeeId,
                roleId,
            },
        },
    });
});

exports.getEffectivePermissions = asyncHandler(async (employeeId, tx = prisma) => {
    const assignments = await tx.employeeRole.findMany({
        where: {
            employeeId,
            role: {
                isDeleted: false,
                isActive: true,
            },
        },
        select: {
            role: {
                select: {
                    permissions: {
                        select: {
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
                    },
                },
            },
        },
    });

    const map = new Map();
    for (const assignment of assignments) {
        for (const rp of assignment.role.permissions) {
            if (!map.has(rp.permission.id)) {
                map.set(rp.permission.id, rp.permission);
            }
        }
    }

    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
});

exports.restore = asyncHandler(async (id, tx = prisma) => {
    return tx.employee.update({
        where: {
            id,
            isDeleted: true,
        },
        data: {
            isDeleted: false,
            isActive: true,
        },
        select: employeeSelect,
    });
});
