
const CustomError = require("../../shared/errors/CustomError");
const USER = require("./user.repository");


const findById = async (id) => {
    const existing = await USER.findById(id);
    if (!existing) throw new CustomError(404, "User not found.");
    return existing;
}
// const findByEmail = async (email) => {
//     const existing = await userRepository.findByEmail(email);
//     if (!existing) throw new CustomError(404, "Email not found.");
//     return existing;
// }

module.exports = {
    findById
}