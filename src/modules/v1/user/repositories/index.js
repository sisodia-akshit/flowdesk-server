const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.findById = asyncHandler(async (id, tx = prisma) => {
  return tx.user.findUnique({
    where: {
      id,
    },
  });
});

exports.findByEmail = asyncHandler(async (email, tx = prisma) => {
  return tx.user.findFirst({
    where: {
      email,
    },
  });
});

exports.findUnique = asyncHandler(async (id, tx = prisma) => {
  return tx.user.findFirst({
    where: {
      id,
    }
  });
});
exports.findAll = asyncHandler(async (params, currentUser, tx = prisma) => {
  return tx.user.findMany({
    select: {
      id: true,
      fullName: true,
      avatar: true,
      email: true,
      phone: true,
      createdAt: true,
    }
  });
});

exports.create = asyncHandler(async (data, tx = prisma) => {
  return tx.user.create({
    data,
  });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
  return tx.user.update({
    where: {
      id,
      isDeleted: false
    },
    data,
  });
});

exports.updatePassword = asyncHandler(async (id, password, tx = prisma) => {
  return tx.user.update({
    where: {
      id,
    },
    data: {
      password
    },
  });
});