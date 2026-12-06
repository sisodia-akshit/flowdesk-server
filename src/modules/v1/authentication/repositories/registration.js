const prisma = require("../../../../config/prisma");
const asyncHandler = require("../../../../shared/errors/asyncHandler");

exports.findById = asyncHandler(async (id, tx = prisma) => {
  return tx.registration.findUnique({
    where: {
      id,
      isDeleted: false
    },
  });
});

exports.findByEmail = asyncHandler(async (email, tx = prisma) => {
  return tx.registration.findUnique({
    where: {
      email,
      isDeleted: false
    },
  });
});

exports.create = asyncHandler(async (data, tx = prisma) => {
  return tx.registration.create({
    data,
  });
});

exports.update = asyncHandler(async (id, data, tx = prisma) => {
  return tx.registration.update({
    where: {
      id,
      isDeleted: false
    },
    data,
  });
});

exports.remove = asyncHandler(async (id, tx = prisma) => {
  return tx.registration.update({
    where: {
      id,
      isDeleted: false
    },
    data: {
      isDeleted: true
    }
  });
});