const CustomError = require("../../shared/errors/CustomError");
const USER = require("./user.repository");
const { sanitizeUser } = require("../../utils/sanitize");


const findById = async (id) => {
    const existing = await USER.findById(id);
    if (!existing) throw new CustomError(404, "User not found.");
    return sanitizeUser(existing);
}
const findAll = async (params, currentUser) => {
    const existing = await USER.findAll(params, currentUser);
    return existing;
}

const updateMe = async (payload, currentUser) => {
    await USER.update(currentUser.id, payload);
}

// const findByEmail = async (email) => {
//     const existing = await USER.findByEmail(email);
//     if (!existing) throw new CustomError(404, "Email not found.");
//     return existing;
// }



const USER_SERVICES = {
    findById,
    findAll,
    updateMe
};

module.exports = USER_SERVICES;