const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.create = asyncHandler(async (data, tx = prisma) => {
    return tx.location.create({
        data: {
            name: data.name,

            country: data.country,
            state: data.state,
            city: data.city,

            organizationId: data.organizationId,
            createdBy: data.createdBy
        }
    })
});
exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        isActive,
        organizationId,
        country,
        state,
        city,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
    } = query;

    const allowedSortFields = [
        "name",
        "country",
        "state",
        "city",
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
        ...(country && { country: { equals: country, mode: "insensitive" } }),
        ...(state && { state: { equals: state, mode: "insensitive" } }),
        ...(city && { city: { equals: city, mode: "insensitive" } }),

        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
                { country: { contains: search, mode: "insensitive" } },
                { state: { contains: search, mode: "insensitive" } },
                { city: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [data, totalRecords] = await tx.$transaction([
        tx.location.findMany({
            where,
            select: {
                id: true,
                name: true,
                country: true,
                state: true,
                city: true,
                organizationId: true,

                isActive: true,
                createdBy: true,
                createdAt: true,
                updatedAt: true,

                organization: {
                    select: {
                        id: true,
                        name: true,
                    }
                }
            },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx.location.count({ where }),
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

    return tx.location.findMany({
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
    return tx.location.findFirst({
        where: {
            id,
            isDeleted: false
        },
        select: {
            id: true,
            name: true,
            country: true,
            state: true,
            city: true,
            organizationId: true,

            isActive: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,

            organization: {
                select: {
                    id: true,
                    name: true,
                }
            }
        }
    });
});
exports.getByIdIncludeDeleted = asyncHandler(async (id, tx = prisma) => {
    return tx.location.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            country: true,
            state: true,
            city: true,
            organizationId: true,

            isActive: true,
            isDeleted: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
        }
    });
});
exports.findByUnique = asyncHandler(async ({ organizationId, name, country, state, city, excludeId }, tx = prisma) => {
    return tx.location.findFirst({
        where: {
            organizationId,
            name: { equals: name, mode: "insensitive" },
            country: { equals: country, mode: "insensitive" },
            state: { equals: state, mode: "insensitive" },
            city: { equals: city, mode: "insensitive" },
            ...(excludeId && { id: { not: excludeId } }),
        },
        select: {
            id: true,
            isDeleted: true,
        }
    });
});
exports.update = asyncHandler(async (id, data, tx = prisma) => {
    return tx.location.update({
        where: {
            id,
            isDeleted: false
        },
        data
    });
});
exports.restore = asyncHandler(async (id, tx = prisma) => {
    return tx.location.update({
        where: {
            id,
            isDeleted: true
        },
        data: {
            isDeleted: false,
            isActive: true,
        }
    });
});