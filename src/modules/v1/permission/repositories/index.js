const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

const permissionSelect = {
    id: true,
    code: true,
    name: true,
    description: true,
    module: true,
    resource: true,
    action: true,
    createdAt: true,
    updatedAt: true,
};

exports.create = asyncHandler(async (data, tx = prisma) => {
    return tx.permission.create({
        data: {
            code: data.code,
            name: data.name,
            description: data.description ?? null,
            module: data.module,
            resource: data.resource,
            action: data.action,
        },
        select: permissionSelect,
    });
});

exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        module: mod,
        resource,
        action,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
    } = query;

    const allowedSortFields = [
        "code",
        "name",
        "module",
        "resource",
        "action",
        "createdAt",
        "updatedAt",
    ];

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
        ...(mod && { module: { equals: mod, mode: "insensitive" } }),
        ...(resource && { resource: { equals: resource, mode: "insensitive" } }),
        ...(action && { action: { equals: action, mode: "insensitive" } }),

        ...(search && {
            OR: [
                { code: { contains: search, mode: "insensitive" } },
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
                { module: { contains: search, mode: "insensitive" } },
                { resource: { contains: search, mode: "insensitive" } },
                { action: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [data, totalRecords] = await tx.$transaction([
        tx.permission.findMany({
            where,
            select: permissionSelect,
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx.permission.count({ where }),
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
        module: mod,
        resource,
        action,
        page = 1,
        limit = 10,
    } = query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
        ...(mod && { module: { equals: mod, mode: "insensitive" } }),
        ...(resource && { resource: { equals: resource, mode: "insensitive" } }),
        ...(action && { action: { equals: action, mode: "insensitive" } }),
        ...(search && {
            OR: [
                { code: { contains: search, mode: "insensitive" } },
                { name: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    return tx.permission.findMany({
        where,
        select: {
            id: true,
            code: true,
            name: true,
            module: true,
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
        orderBy: {
            code: "asc",
        },
    });
});

exports.getById = asyncHandler(async (id, tx = prisma) => {
    return tx.permission.findUnique({
        where: { id },
        select: permissionSelect,
    });
});

exports.getByIds = asyncHandler(async (ids, tx = prisma) => {
    return tx.permission.findMany({
        where: {
            id: { in: ids },
        },
        select: {
            id: true,
            code: true,
        },
    });
});

exports.findByCode = asyncHandler(async (code, excludeId, tx = prisma) => {
    return tx.permission.findFirst({
        where: {
            code: { equals: code, mode: "insensitive" },
            ...(excludeId && { id: { not: excludeId } }),
        },
        select: {
            id: true,
            code: true,
        },
    });
});

exports.countRoleAssignments = asyncHandler(async (permissionId, tx = prisma) => {
    return tx.rolePermission.count({
        where: { permissionId },
    });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
    return tx.permission.update({
        where: { id },
        data,
        select: permissionSelect,
    });
});

exports.delete = asyncHandler(async (id, tx = prisma) => {
    return tx.permission.delete({
        where: { id },
    });
});
