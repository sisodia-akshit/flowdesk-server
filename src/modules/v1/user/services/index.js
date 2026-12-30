const CustomError = require("../../../../shared/errors/CustomError");
const REPOSITORY = require("../repositories");
const { sanitizeUser } = require("../../../../shared/sanitizeData");

const path = require("path")
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.uploadAvatar = async (params, file, user) => {
    const existing = await REPOSITORY.findById(id);
    if (!existing) throw new CustomError(`${moduleName} not found.`, 404);
    if (existing.id !== user.id) throw new CustomError(`You cannot update this ${moduleName}`, 400)

    return await REPOSITORY.update(params.id, {
        avatar: file?.url || null,
    })
}
exports.findById = async (id) => {
    const existing = await REPOSITORY.findById(id);
    if (!existing) throw new CustomError("User not found.", 404);
    return sanitizeUser(existing);
}
exports.findAll = async (params, currentUser) => {
    const existing = await REPOSITORY.findAll(params, currentUser);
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

