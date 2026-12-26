const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.createClient = asyncHandler(async (data, tx = prisma) => {
    return tx.client.create({
        data,
    });
});
exports.getClientByCode = asyncHandler(async (code, tx = prisma) => {
    return tx.client.findFirst({
        where: {
            code,
        },
        select: {
            id: true,
            code: true,
            secretHash: true,
            name: true,
            status: true,
            expiresAt: true,
            createdAt: true,
            updatedAt: true,

            scopes: {
                select: {
                    scope: {
                        select: {
                            code: true,
                        },
                    },
                },
            },
        }
    });
});