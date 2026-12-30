const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.create = asyncHandler(async (data, tx = prisma) => {
    return tx.designation.create({
        data: {
            title: data.title,
            grade: data.grade ?? null,
            departmentId: data.departmentId,
            createdBy: data.createdBy,
        },
    });
});

exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        isActive,
        departmentId,
        organizationId,
        grade,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
    } = query;

    const allowedSortFields = [
        "title",
        "grade",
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

        ...(departmentId && { departmentId }),
        ...(organizationId && { department: { organizationId } }),
        ...(grade && { grade: { equals: grade, mode: "insensitive" } }),

        ...(search && {
            OR: [
                { title: { contains: search, mode: "insensitive" } },
                { grade: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [data, totalRecords] = await tx.$transaction([
        tx.designation.findMany({
            where,
            select: {
                id: true,
                title: true,
                grade: true,
                departmentId: true,
                isActive: true,
                createdBy: true,
                createdAt: true,
                updatedAt: true,
                department: {
                    select: {
                        id: true,
                        name: true,
                        organizationId: true,
                    },
                },
            },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx.designation.count({ where }),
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
        departmentId,
        organizationId,
        page = 1,
        limit = 10,
    } = query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
        isDeleted: false,
        isActive: true,
        ...(departmentId && { departmentId }),
        ...(organizationId && { department: { organizationId } }),
        ...(search && {
            OR: [
                { title: { contains: search, mode: "insensitive" } },
                { grade: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    return tx.designation.findMany({
        where,
        select: {
            id: true,
            title: true,
            grade: true,
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
        orderBy: {
            title: "asc",
        },
    });
});

exports.getById = asyncHandler(async (id, tx = prisma) => {
    return tx.designation.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        select: {
            id: true,
            title: true,
            grade: true,
            departmentId: true,
            isActive: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
            department: {
                select: {
                    id: true,
                    name: true,
                    organizationId: true,
                },
            },
        },
    });
});

exports.getByIdIncludeDeleted = asyncHandler(async (id, tx = prisma) => {
    return tx.designation.findUnique({
        where: { id },
        select: {
            id: true,
            title: true,
            grade: true,
            departmentId: true,
            isActive: true,
            isDeleted: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
        },
    });
});

exports.findByUnique = asyncHandler(async ({ departmentId, title, excludeId }, tx = prisma) => {
    return tx.designation.findFirst({
        where: {
            departmentId,
            title: { equals: title, mode: "insensitive" },
            ...(excludeId && { id: { not: excludeId } }),
        },
        select: {
            id: true,
            isDeleted: true,
        },
    });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
    return tx.designation.update({
        where: {
            id,
            isDeleted: false,
        },
        data,
    });
});

exports.restore = asyncHandler(async (id, tx = prisma) => {
    return tx.designation.update({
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
