const prisma = require("../../../config/prisma");

const findBySlug = async (slug, tx = prisma) => {
  return tx.organization.findUnique({
    where: { slug },
  });
};

const create = async (data, tx = prisma) => {
  return tx.organization.create({
    data,
  });
};

module.exports = {
  findBySlug,
  create,
};