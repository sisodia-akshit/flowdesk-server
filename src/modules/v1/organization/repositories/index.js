const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

const path = require("path")
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.create = asyncHandler(async (data, tx = prisma) => {
    return tx[moduleName].create({
        data: {
            code: data.code,
            name: data.name,
            legalName: data.legalName ?? null,

            logoUrl: data.logoUrl ?? null,
            logoKey: data.logoKey ?? null,
            website: data.website ?? null,

            organizationType: data.organizationType ?? null,
            industry: data.industry ?? null,

            email: data.email ?? null,
            phone: data.phone ?? null,
            supportEmail: data.supportEmail ?? null,
            supportPhone: data.supportPhone ?? null,

            registrationNumber: data.registrationNumber ?? null,
            taxIdentificationNumber: data.taxIdentificationNumber ?? null,

            timezone: data.timezone ?? "Asia/Kolkata",
            locale: data.locale ?? "en-IN",
            currency: data.currency ?? "INR",

            createdBy: data.createdBy,
        }
    });
});
exports.getAll = asyncHandler(async (query, tx = prisma) => {
    const {
        search,
        isActive,
        organizationType,
        industry,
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

        ...(organizationType && { organizationType }),

        ...(industry && { industry }),

        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
                { code: { contains: search, mode: "insensitive" } },
                { legalName: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    const orderBy = {
        [allowedSortFields.includes(sortBy) ? sortBy : "createdAt"]:
            sortOrder === "asc" ? "asc" : "desc",
    };

    const [organizations, totalRecords] = await tx.$transaction([
        tx[moduleName].findMany({
            where,
            select: {
                id: true,
                code: true,
                name: true,
                legalName: true,
                organizationType: true,
                industry: true,
                isActive: true,
                createdBy: true,
                createdAt: true,
                updatedAt: true,
            },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
            orderBy,
        }),

        tx[moduleName].count({ where }),
    ]);

    return {
        data: organizations,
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
exports.getById = asyncHandler(async (id, tx = prisma) => {
    return tx[moduleName].findFirst({
        where: {
            id,
            isDeleted: false
        },
        select: {
            id: true,
            code: true,
            name: true,
            legalName: true,
            organizationType: true,
            industry: true,
            isActive: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
        }
    })
});
exports.update = asyncHandler(async (id, data, tx = prisma) => {
    return tx[moduleName].update({
        where: {
            id,
            isDeleted: false
        },
        data
    })
});
exports.restore = asyncHandler(async (id, tx = prisma) => {
    return tx[moduleName].update({
        where: {
            id,
            isDeleted: true
        },
        data: {
            isDeleted: false,
            isActive: true,
        }
    })
});