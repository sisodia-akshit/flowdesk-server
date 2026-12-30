const CustomError = require("../../../../shared/errors/CustomError");
const organizationRepository = require("../../organization/repositories");
const businessUnitRepository = require("../../businessUnit/repositories");
const REPOSITORY = require("../repositories");

const moduleName = "department";

exports.create = async (payload, user) => {
    const organization = await organizationRepository.getById(payload.organizationId);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }

    if (payload.businessUnitId) {
        const businessUnit = await businessUnitRepository.getById(payload.businessUnitId);
        if (!businessUnit) {
            throw new CustomError("Business unit not found or deleted.", 404);
        }
        if (businessUnit.organizationId !== payload.organizationId) {
            throw new CustomError("Business unit does not belong to this organization.", 400);
        }
    }

    return await REPOSITORY.create({
        ...payload,
        createdBy: user.id,
    });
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
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    return exists;
};

exports.update = async (params, payload, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) {
        throw new CustomError(`You cannot update this ${moduleName}`, 403);
    }

    const hasChanges = Object.keys(payload).some(
        (key) => payload[key] !== exists[key]
    );
    if (!hasChanges) {
        throw new CustomError("No changes detected.", 400);
    }

    if (payload.businessUnitId) {
        const businessUnit = await businessUnitRepository.getById(payload.businessUnitId);
        if (!businessUnit) {
            throw new CustomError("Business unit not found or deleted.", 404);
        }
        if (businessUnit.organizationId !== exists.organizationId) {
            throw new CustomError("Business unit does not belong to this organization.", 400);
        }
    }

    return await REPOSITORY.update(params.id, payload);
};

exports.deactivate = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) {
        throw new CustomError(`You cannot update this ${moduleName}`, 403);
    }

    return await REPOSITORY.update(params.id, { isActive: false });
};

exports.reactivate = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) {
        throw new CustomError(`You cannot update this ${moduleName}`, 403);
    }

    return await REPOSITORY.update(params.id, { isActive: true });
};

exports.delete = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) {
        throw new CustomError(`You cannot delete this ${moduleName}`, 403);
    }

    return await REPOSITORY.update(params.id, { isDeleted: true, isActive: false });
};

exports.restore = async (params, user) => {
    const exists = await REPOSITORY.getByIdIncludeDeleted(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found.`, 404);
    }
    if (!exists.isDeleted) {
        throw new CustomError(`${moduleName} is not deleted.`, 400);
    }
    if (exists.createdBy !== user.id) {
        throw new CustomError(`You cannot restore this ${moduleName}`, 403);
    }

    return await REPOSITORY.restore(params.id);
};
