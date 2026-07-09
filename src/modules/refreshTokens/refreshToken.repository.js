const prisma = require("../../config/prisma");

const findByEmail = async (email, tx = prisma) => {
  return tx.refreshToken.findFirst({
    where: {
      email,
    },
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

module.exports = {
  findByEmail,
  create,
  update,
};