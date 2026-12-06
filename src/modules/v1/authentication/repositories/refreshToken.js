const prisma = require("../../../../config/prisma");

const findByEmail = async (email, tx = prisma) => {
  return tx.refreshToken.findFirst({
    where: {
      email,
    },
  });
};

const findByToken = async (token, tx = prisma) => {
  return tx.refreshToken.findFirst({
    where: { token },
  });
};

const create = async (data, tx = prisma) => {
  return tx.refreshToken.create({
    data,
  });
};

const update = async (id, data, tx = prisma) => {
  return tx.refreshToken.update({
    where: {
      id,
    },
    data,
  });
};

const remove = async (id, tx = prisma) => {
  return tx.refreshToken.delete({
    where: {
      id,
    },
  });
};

module.exports = {
  findByEmail,
  findByToken,
  create,
  update,
  remove,
};