const CustomError = require("../../../../shared/errors/CustomError");
const organizationRepository = require("../../organization/repositories");
const permissionRepository = require("../../permission/repositories");
const REPOSITORY = require("../repositories");

const moduleName = "role";

const validatePermissions = async (permissionIds) => {
    if (!permissionIds?.length) return;

    const records = await permissionRepository.getByIds(permissionIds);
    if (records.length !== permissionIds.length) {
        throw new CustomError("One or more permissions were not found.", 404);
    }
};

const assertCanModifyRole = (role, user, action) => {
    if (role.isSystem) {
        throw new CustomError(`System ${moduleName} cannot be ${action}.`, 403);
    }
    if (role.createdBy && role.createdBy !== user.id) {
        throw new CustomError(`You cannot ${action} this ${moduleName}`, 403);
    }
};

exports.create = async (payload, user) => {
    const organization = await organizationRepository.getById(payload.organizationId);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }

    const existing = await REPOSITORY.findByUnique({
        organizationId: payload.organizationId,
        name: payload.name,
    });
    if (existing) {
        const message = existing.isDeleted
            ? `${moduleName} already exists in deleted state. Restore it instead.`
            : `${moduleName} already exists for this organization.`;
        throw new CustomError(message, 409);
    }

    await validatePermissions(payload.permissionIds);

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
    assertCanModifyRole(exists, user, "update");

    const hasChanges = Object.keys(payload).some((key) => {
        if (key === "permissionIds") return true;
        return payload[key] !== exists[key];
    });
    if (!hasChanges) {
        throw new CustomError("No changes detected.", 400);
    }

    if (payload.name !== undefined) {
        const duplicate = await REPOSITORY.findByUnique({
            organizationId: exists.organizationId,
            name: payload.name,
            excludeId: params.id,
        });
        if (duplicate) {
            throw new CustomError(`${moduleName} already exists for this organization.`, 409);
        }
    }

    if (payload.permissionIds !== undefined) {
        await validatePermissions(payload.permissionIds);
    }

    return await REPOSITORY.update(params.id, payload);
};

exports.getPermissions = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    return await REPOSITORY.getRolePermissions(params.id);
};

exports.syncPermissions = async (params, payload, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    assertCanModifyRole(exists, user, "update");

    await validatePermissions(payload.permissionIds);

    return await REPOSITORY.syncPermissions(params.id, payload.permissionIds);
};

exports.removePermission = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    assertCanModifyRole(exists, user, "update");

    const assignment = await REPOSITORY.findRolePermission(params.id, params.permissionId);
    if (!assignment) {
        throw new CustomError("Permission is not assigned to this role.", 404);
    }

    return await REPOSITORY.removePermission(params.id, params.permissionId);
};

exports.deactivate = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    assertCanModifyRole(exists, user, "deactivate");

    return await REPOSITORY.update(params.id, { isActive: false });
};

exports.reactivate = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy && exists.createdBy !== user.id) {
        throw new CustomError(`You cannot update this ${moduleName}`, 403);
    }

    return await REPOSITORY.update(params.id, { isActive: true });
};

exports.delete = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    assertCanModifyRole(exists, user, "delete");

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
    if (exists.createdBy && exists.createdBy !== user.id) {
        throw new CustomError(`You cannot restore this ${moduleName}`, 403);
    }

    return await REPOSITORY.restore(params.id);
};
