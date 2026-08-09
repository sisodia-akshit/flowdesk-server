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
    }
  });
}
const findAll = async (params, currentUser, tx = prisma) => {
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

const updatePassword = async (id, password, tx = prisma) => {
  return tx.user.update({
    where: {
      id,
    },
    data: {
      password
    },
  });
};

const USER = {
  findById,
  findByEmail,
  findAll,
  create,
  update,
  updatePassword,
  findUnique,
};
module.exports = USER;