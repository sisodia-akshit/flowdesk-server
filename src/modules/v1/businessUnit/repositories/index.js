const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.create = asyncHandler(async (data, tx = prisma) => {
    return tx.businessUnit.create({
        data: {
            code: data.code,
            name: data.name,
            organizationId: data.organizationId,
            createdBy: data.createdBy,
        },
    });
});

exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        isActive,
        organizationId,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
    } = query;

    const allowedSortFields = [
        "name",
        "code",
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

        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
                { code: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [data, totalRecords] = await tx.$transaction([
        tx.businessUnit.findMany({
            where,
            select: {
                id: true,
                code: true,
                name: true,
                organizationId: true,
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
            },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx.businessUnit.count({ where }),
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
                { code: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    return tx.businessUnit.findMany({
        where,
        select: {
            id: true,
            code: true,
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
    return tx.businessUnit.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        select: {
            id: true,
            code: true,
            name: true,
            organizationId: true,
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
        },
    });
});

exports.getByIds = asyncHandler(async (ids, tx = prisma) => {
    return tx.businessUnit.findMany({
        where: {
            id: { in: ids },
            isDeleted: false,
        },
        select: {
            id: true,
            organizationId: true,
        },
    });
});

exports.getByIdIncludeDeleted = asyncHandler(async (id, tx = prisma) => {
    return tx.businessUnit.findUnique({
        where: { id },
        select: {
            id: true,
            code: true,
            name: true,
            organizationId: true,
            isActive: true,
            isDeleted: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
        },
    });
});

exports.findByCode = asyncHandler(async ({ organizationId, code }, tx = prisma) => {
    return tx.businessUnit.findFirst({
        where: {
            organizationId,
            code,
        },
        select: {
            id: true,
            isDeleted: true,
        },
    });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
    return tx.businessUnit.update({
        where: {
            id,
            isDeleted: false,
        },
        data,
    });
});

exports.restore = asyncHandler(async (id, tx = prisma) => {
    return tx.businessUnit.update({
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
