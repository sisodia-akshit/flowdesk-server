const authService = require("./auth.service");

const register = async (req, res, next) => {
  try {
    const data = await authService.register(req.body);

    return res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
};