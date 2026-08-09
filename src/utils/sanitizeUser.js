function sanitizeUser(user) {
  console.log("sss",user)
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    photo: user.photo,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

module.exports = sanitizeUser;
