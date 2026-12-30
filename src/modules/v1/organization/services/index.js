const CustomError = require("../../../../shared/errors/CustomError");
const REPOSITORY = require("../repositories");
const generateCode = require("../../../../shared/generateCode");

const path = require("path")
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.create = async (payload, file, user) => {
    const { name, ...rest } = payload;
    const code = generateCode(name);

    return await REPOSITORY.create({
        code,
        name,
        ...rest,

        logoUrl: file?.url || null,
        logoPublicId: file?.publicId || null,

        createdBy: user.id
    })
}
exports.getAll = async (query, user) => {
    return await REPOSITORY.getAll(query)
}
exports.getById = async (params, user) => {
    return await REPOSITORY.getById(params.id)
}
exports.updateLogo = async (params, file, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) throw new CustomError(`You cannot update this ${moduleName}`, 400)

    return await REPOSITORY.update(params.id, {
        logoUrl: file?.url || null,
        logoPublicId: file?.publicId || null,
    })
}
exports.update = async (params, payload, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) throw new CustomError(`You cannot update this ${moduleName}`, 400)

    const hasChanges = Object.keys(payload).some(
        (key) => payload[key] !== exists[key]
    );

    if (!hasChanges) {
        throw new CustomError("No changes detected.", 400);
    }
    return await REPOSITORY.update(params.id, payload)
}
exports.deactivate = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) throw new CustomError(`You cannot update this ${moduleName}`, 400);

    return await REPOSITORY.update(params.id, { isActive: false });
}
exports.reactivate = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) throw new CustomError(`You cannot update this ${moduleName}`, 400);

    return await REPOSITORY.update(params.id, { isActive: true });
}
exports.delete = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) throw new CustomError(`You cannot delete this ${moduleName}`, 400);

    return await REPOSITORY.update(params.id, { isdeleted: true, isActive: false });
}
exports.restore = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) throw new CustomError(`You cannot delete this ${moduleName}`, 400);

    return await REPOSITORY.restore(params.id);
}