const prisma = require("../../../../config/prisma");

exports.create = async (data, tx = prisma) => {
  return tx.session.create({
    data,
  });
};
exports.findById = async (id, tx = prisma) => {
  return tx.session.findFirst({
    where: {
      id,
    },
  });
};
exports.update = async (id, data, tx = prisma) => {
  return tx.session.update({
    where: {
      id,
    },
    data,
  });
};
exports.updateMany = async (user_id, data, tx = prisma) => {
  return tx.session.updateMany({
    where: {
      userId,
    },
    data,
  });
};

exports.remove = async (id, tx = prisma) => {
  return tx.session.delete({
    where: {
      id,
    },
  });
};