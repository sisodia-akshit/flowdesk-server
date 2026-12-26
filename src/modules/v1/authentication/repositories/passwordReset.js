const prisma = require("../../../../config/prisma");

exports.create = async (data, tx = prisma) => {
  return tx.passwordReset.create({
    data,
  });
};

exports.findByUserId = async (userId, tx = prisma) => {
  return tx.passwordReset.findFirst({
    where: {
      userId,
      is_used: false,
    },
    orderBy: {
      created_at: "desc",
    },
  });
};

exports.findByToken = async (token_hash, tx = prisma) => {
  return tx.passwordReset.findFirst({
    where: { token_hash },
  });
};

exports.update = async (id, data, tx = prisma) => {
  return tx.passwordReset.update({
    where: {
      id,
    },
    data,
  });
};
