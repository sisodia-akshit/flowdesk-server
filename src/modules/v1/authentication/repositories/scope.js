const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.createScope = asyncHandler(async (data, tx = prisma) => {
    return tx.scope.create({
        data,
    });
});
exports.getAllScopes = asyncHandler(async (params, tx = prisma) => {
    return tx.scope.findMany();
});