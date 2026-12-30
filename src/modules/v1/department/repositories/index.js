const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.create = asyncHandler(async (data, tx = prisma) => {
    return tx.department.create({
        data: {
            name: data.name,
            organizationId: data.organizationId,
            businessUnitId: data.businessUnitId ?? null,
            createdBy: data.createdBy,
        },
    });
});

exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        isActive,
        organizationId,
        businessUnitId,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
    } = query;

    const allowedSortFields = [
        "name",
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

        ...(organizationId && { organizationId }),
        ...(businessUnitId && { businessUnitId }),

        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [data, totalRecords] = await tx.$transaction([
        tx.department.findMany({
            where,
            select: {
                id: true,
                name: true,
                organizationId: true,
                businessUnitId: true,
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
                businessUnit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    },
                },
            },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx.department.count({ where }),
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
        businessUnitId,
        page = 1,
        limit = 10,
    } = query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
        isDeleted: false,
        isActive: true,
        ...(organizationId && { organizationId }),
        ...(businessUnitId && { businessUnitId }),
        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    return tx.department.findMany({
        where,
        select: {
            id: true,
            name: true,
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
        orderBy: {
            name: "asc",
        },
    });
});

exports.getById = asyncHandler(async (id, tx = prisma) => {
    return tx.department.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        select: {
            id: true,
            name: true,
            organizationId: true,
            businessUnitId: true,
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
            businessUnit: {
                select: {
                    id: true,
                    code: true,
                    name: true,
                },
            },
        },
    });
});

exports.getByIdIncludeDeleted = asyncHandler(async (id, tx = prisma) => {
    return tx.department.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            organizationId: true,
            businessUnitId: true,
            isActive: true,
            isDeleted: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
        },
    });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
    return tx.department.update({
        where: {
            id,
            isDeleted: false,
        },
        data,
    });
});

exports.restore = asyncHandler(async (id, tx = prisma) => {
    return tx.department.update({
        where: {
            id,
            isDeleted: true,
        },
        data: {
            isDeleted: false,
            isActive: true,
        },
    });
});
