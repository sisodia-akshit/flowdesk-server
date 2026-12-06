const CustomError = require("../../../../shared/errors/CustomError");
const USER = require("../repositories");
const { sanitizeUser } = require("../../../../shared/sanitizeData");


exports.findById = async (id) => {
    const existing = await USER.findById(id);
    if (!existing) throw new CustomError("User not found.", 404);
    return sanitizeUser(existing);
}
exports.findAll = async (params, currentUser) => {
    const existing = await USER.findAll(params, currentUser);
    return existing;
}

exports.updateMe = async (payload, currentUser) => {
    await USER.update(currentUser.id, payload);
}

// exports.const findByEmail = async (email) => {
//     const existing = await USER.findByEmail(email);
//     if (!existing) throw new CustomError("Email not found.",404);
//     return existing;
// }

