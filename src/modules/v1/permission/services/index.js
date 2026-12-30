const CustomError = require("../../../../shared/errors/CustomError");
const REPOSITORY = require("../repositories");

const moduleName = "permission";

exports.create = async (payload, user) => {
    const existing = await REPOSITORY.findByCode(payload.code);
    if (existing) {
        throw new CustomError(`${moduleName} with this code already exists.`, 409);
    }

    return await REPOSITORY.create(payload);
};

exports.getAll = async (query, user) => {
    return await REPOSITORY.getAll(query);
};

exports.getAllOptions = async (query, user) => {
    return await REPOSITORY.getAllOptions(query);
};

exports.getById = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found.`, 404);
    }
    return exists;
};

exports.update = async (params, payload, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found.`, 404);
    }

    const hasChanges = Object.keys(payload).some(
        (key) => payload[key] !== exists[key]
    );
    if (!hasChanges) {
        throw new CustomError("No changes detected.", 400);
    }

    if (payload.code !== undefined) {
        const duplicate = await REPOSITORY.findByCode(payload.code, params.id);
        if (duplicate) {
            throw new CustomError(`${moduleName} with this code already exists.`, 409);
        }
    }

    return await REPOSITORY.update(params.id, payload);
};

exports.delete = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found.`, 404);
    }

    const assignedCount = await REPOSITORY.countRoleAssignments(params.id);
    if (assignedCount > 0) {
        throw new CustomError(
            `Cannot delete ${moduleName} because it is assigned to one or more roles.`,
            409
        );
    }

    return await REPOSITORY.delete(params.id);
};
