const CustomError = require("../../../../shared/errors/CustomError");
const generateCode = require("../../../../shared/generateCode");
const userRepository = require("../../user/repositories");
const organizationRepository = require("../../organization/repositories");
const departmentRepository = require("../../department/repositories");
const designationRepository = require("../../designation/repositories");
const locationRepository = require("../../location/repositories");
const roleRepository = require("../../role/repositories");
const businessUnitRepository = require("../../businessUnit/repositories");
const REPOSITORY = require("../repositories");

const moduleName = "employee";

const validateBusinessUnits = async (businessUnits, organizationId) => {
    if (!businessUnits?.length) return;

    const ids = businessUnits.map((bu) => bu.businessUnitId);
    const records = await businessUnitRepository.getByIds(ids);

    if (records.length !== ids.length) {
        throw new CustomError("One or more business units were not found or are deleted.", 404);
    }

    const wrongOrg = records.some((bu) => bu.organizationId !== organizationId);
    if (wrongOrg) {
        throw new CustomError("All business units must belong to the employee's organization.", 400);
    }
};

const validateRoles = async (roleIds, organizationId) => {
    if (!roleIds?.length) return;

    const records = await roleRepository.getByIds(roleIds);

    if (records.length !== roleIds.length) {
        throw new CustomError("One or more roles were not found or are deleted.", 404);
    }

    const wrongOrg = records.some((role) => role.organizationId !== organizationId);
    if (wrongOrg) {
        throw new CustomError("All roles must belong to the employee's organization.", 400);
    }
};

exports.create = async (payload, user) => {
    const targetUser = await userRepository.findById(payload.userId);
    if (!targetUser || targetUser.isDeleted) {
        throw new CustomError("User not found or deleted.", 404);
    }

    const organization = await organizationRepository.getById(payload.organizationId);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }

    const existingEmployee = await REPOSITORY.findByUserAndOrg({
        userId: payload.userId,
        organizationId: payload.organizationId,
    });
    if (existingEmployee) {
        const message = existingEmployee.isDeleted
            ? `${moduleName} already exists for this user in deleted state. Restore it instead.`
            : `${moduleName} already exists for this user in this organization.`;
        throw new CustomError(message, 409);
    }

    const [department, designation, location] = await Promise.all([
        departmentRepository.getById(payload.departmentId),
        designationRepository.getById(payload.designationId),
        locationRepository.getById(payload.locationId),
    ]);

    if (!department) {
        throw new CustomError("Department not found or deleted.", 404);
    }
    if (department.organizationId !== payload.organizationId) {
        throw new CustomError("Department does not belong to this organization.", 400);
    }

    if (!designation) {
        throw new CustomError("Designation not found or deleted.", 404);
    }
    if (designation.departmentId !== payload.departmentId) {
        throw new CustomError("Designation does not belong to this department.", 400);
    }

    if (!location) {
        throw new CustomError("Location not found or deleted.", 404);
    }
    if (location.organizationId !== payload.organizationId) {
        throw new CustomError("Location does not belong to this organization.", 400);
    }

    if (payload.reportingManagerId) {
        const manager = await REPOSITORY.getById(payload.reportingManagerId);
        if (!manager) {
            throw new CustomError("Reporting manager not found or deleted.", 404);
        }
        if (manager.organizationId !== payload.organizationId) {
            throw new CustomError("Reporting manager does not belong to this organization.", 400);
        }
    }

    await Promise.all([
        validateRoles(payload.roleIds, payload.organizationId),
        validateBusinessUnits(payload.businessUnits, payload.organizationId),
    ]);

    const code = generateCode(targetUser.fullName || "EMP");

    return await REPOSITORY.create({
        ...payload,
        code,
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

    if (payload.reportingManagerId === params.id) {
        throw new CustomError("Employee cannot be their own reporting manager.", 400);
    }

    const hasChanges = Object.keys(payload).some((key) => {
        if (key === "businessUnits" || key === "roleIds") return true;
        if (payload[key] instanceof Date && exists[key] instanceof Date) {
            return payload[key].getTime() !== exists[key].getTime();
        }
        return payload[key] !== exists[key];
    });
    if (!hasChanges) {
        throw new CustomError("No changes detected.", 400);
    }

    const targetDepartmentId = payload.departmentId ?? exists.departmentId;
    const targetDesignationId = payload.designationId ?? exists.designationId;

    if (payload.departmentId !== undefined) {
        const department = await departmentRepository.getById(payload.departmentId);
        if (!department) {
            throw new CustomError("Department not found or deleted.", 404);
        }
        if (department.organizationId !== exists.organizationId) {
            throw new CustomError("Department does not belong to this organization.", 400);
        }
    }

    if (payload.designationId !== undefined || payload.departmentId !== undefined) {
        const designation = await designationRepository.getById(targetDesignationId);
        if (!designation) {
            throw new CustomError("Designation not found or deleted.", 404);
        }
        if (designation.departmentId !== targetDepartmentId) {
            throw new CustomError("Designation does not belong to this department.", 400);
        }
    }

    if (payload.locationId !== undefined) {
        const location = await locationRepository.getById(payload.locationId);
        if (!location) {
            throw new CustomError("Location not found or deleted.", 404);
        }
        if (location.organizationId !== exists.organizationId) {
            throw new CustomError("Location does not belong to this organization.", 400);
        }
    }

    if (payload.reportingManagerId) {
        const manager = await REPOSITORY.getById(payload.reportingManagerId);
        if (!manager) {
            throw new CustomError("Reporting manager not found or deleted.", 404);
        }
        if (manager.organizationId !== exists.organizationId) {
            throw new CustomError("Reporting manager does not belong to this organization.", 400);
        }
    }

    await Promise.all([
        payload.roleIds !== undefined ? validateRoles(payload.roleIds, exists.organizationId) : undefined,
        payload.businessUnits !== undefined ? validateBusinessUnits(payload.businessUnits, exists.organizationId) : undefined,
    ]);

    return await REPOSITORY.update(params.id, {
        ...payload,
        updatedBy: user.id,
    });
};

exports.getRoles = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    return await REPOSITORY.getEmployeeRoles(params.id);
};

exports.syncRoles = async (params, payload, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) {
        throw new CustomError(`You cannot update this ${moduleName}`, 403);
    }

    await validateRoles(payload.roleIds, exists.organizationId);

    return await REPOSITORY.syncRoles(params.id, payload.roleIds);
};

exports.removeRole = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    if (exists.createdBy !== user.id) {
        throw new CustomError(`You cannot update this ${moduleName}`, 403);
    }

    const assignment = await REPOSITORY.findEmployeeRole(params.id, params.roleId);
    if (!assignment) {
        throw new CustomError("Role is not assigned to this employee.", 404);
    }

    return await REPOSITORY.removeRole(params.id, params.roleId);
};

exports.getPermissions = async (params, user) => {
    const exists = await REPOSITORY.getById(params.id);
    if (!exists) {
        throw new CustomError(`${moduleName} not found or deleted.`, 404);
    }
    return await REPOSITORY.getEffectivePermissions(params.id);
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
