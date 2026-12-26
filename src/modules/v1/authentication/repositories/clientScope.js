const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.createClientScope = asyncHandler(async (data, tx = prisma) => {
    return tx.clientScope.create({
        data,
    });
});
exports.updateClient = asyncHandler(async (data, tx = prisma) => {
    return tx.clientScope.create({
        data,
    });
});
exports.updateClientScope = asyncHandler(async (data, tx = prisma) => {
    return tx.clientScope.create({
        data,
    });
});