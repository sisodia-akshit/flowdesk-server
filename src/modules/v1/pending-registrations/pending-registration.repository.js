const prisma = require("../../../config/prisma");

const findById = async (id, tx = prisma) => {
  return tx.pendingRegistration.findUnique({
    where: {
      id,
      isDeleted: false
    },
  });
};

const findByEmail = async (email, tx = prisma) => {
  return tx.pendingRegistration.findUnique({
    where: {
      email,
      isDeleted: false
    },
  });
};

const create = async (data, tx = prisma) => {
  return tx.pendingRegistration.create({
    data,
  });
};

const update = async (id, data, tx = prisma) => {
  return tx.pendingRegistration.update({
    where: {
      id,
      isDeleted: false
    },
    data,
  });
};

const remove = async (id, tx = prisma) => {
  return tx.pendingRegistration.update({
    where: {
      id,
      isDeleted: false
    },
    data: {
      isDeleted: true
    }
  });
};

module.exports = {
  findById,
  findByEmail,
  create,
  update,
  remove,
};
