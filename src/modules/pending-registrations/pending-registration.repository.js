const prisma = require("../../config/prisma");

const findByEmail = async (email) => {
  return prisma.pendingRegistration.findUnique({
    where: {
      email,
    },
  });
};

const create = async (data) => {
  return prisma.pendingRegistration.create({
    data,
  });
};

const update = async (id, data) => {
  return prisma.pendingRegistration.update({
    where: {
      id,
    },
    data,
  });
};

const remove = async (id) => {
  return prisma.pendingRegistration.delete({
    where: {
      id,
    },
  });
};

module.exports = {
  findByEmail,
  create,
  update,
  remove,
};