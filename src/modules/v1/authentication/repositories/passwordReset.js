const prisma = require("../../../../config/prisma");

const create = async (data, tx = prisma) => {
  return tx.passwordReset.create({
    data,
  });
};

const findByUserId = async (userId, tx = prisma) => {
  return tx.passwordReset.findFirst({
    where: {
      userId,
      isUsed: false,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const findByToken = async (tokenHash, tx = prisma) => {
  return tx.passwordReset.findFirst({
    where: { tokenHash },
  });
};

const update = async (id, data, tx = prisma) => {
  return tx.passwordReset.update({
    where: {
      id,
    },
    data,
  });
};


// const findByEmail = async (email, tx = prisma) => {
//   return tx.refreshToken.findFirst({
//     where: {
//       email,
//     },
//   });
// };



// const remove = async (id, tx = prisma) => {
//   return tx.refreshToken.delete({
//     where: {
//       id,
//     },
//   });
// };

const PASSWORD_RESET = {
  create,
  findByUserId,
  findByToken,
  update,
};

module.exports = PASSWORD_RESET;