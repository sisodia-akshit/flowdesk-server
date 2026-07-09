const create = async (data, tx = prisma) => {
  return tx.role.create({
    data,
  });
};

module.exports = {
  create,
};