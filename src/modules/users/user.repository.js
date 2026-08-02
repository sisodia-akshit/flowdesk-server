const prisma = require("../../config/prisma");

const findById = async (id, tx = prisma) => {
  return tx.user.findUnique({
    where: {
      id,
    },
  });
};

const findByEmail = async (email, tx = prisma) => {
  return tx.user.findFirst({
    where: {
      email,
    },
  });
};

const findUnique = async (id, tx = prisma) => {
  return tx.user.findFirst({
    where: {
      id,
    },
    include: {
      organization: true,
      role: true
    },
  });
}

const create = async (data, tx = prisma) => {
  return tx.user.create({
    data,
  });
};

const update = async (id, data, tx = prisma) => {
  return tx.user.update({
    where: {
      id,
    },
    data,
  });
};

module.exports = {
  findById,
  findByEmail,
  create,
  update,
  findUnique,
};