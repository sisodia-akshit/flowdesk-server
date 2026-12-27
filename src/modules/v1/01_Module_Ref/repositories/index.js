const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.create = asyncHandler(async (data, tx = prisma) => {
    return tx.modelName.create({
        data
    });
});