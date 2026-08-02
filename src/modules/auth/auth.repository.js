const prisma = require("../../config/prisma");

exports.findById = async (id, tx = prisma) => {
  return tx.registration.findUnique({
    where: {
      id,
      isDeleted: false
    },
  });
};

exports.findByEmail = async (email, tx = prisma) => {
  return tx.registration.findUnique({
    where: {
      email,
      isDeleted: false
    },
  });
};

exports.create = async (data, tx = prisma) => {
  return tx.registration.create({
    data,
  });
};

exports.update = async (id, data, tx = prisma) => {
  return tx.registration.update({
    where: {
      id,
      isDeleted: false
    },
    data,
  });
};

exports.remove = async (id, tx = prisma) => {
  return tx.registration.update({
    where: {
      id,
      isDeleted: false
    },
    data: {
      isDeleted: true
    }
  });
};
