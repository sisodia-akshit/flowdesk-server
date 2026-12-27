const CustomError = require("../../../../shared/errors/CustomError");
const ORGANIZATION = require("../repositories/organization");
const generateOrganizationCode = require("../utils/generateOrganizationCode");

exports.createOrgaization = async (payload, file, user) => {
    const { name, ...rest } = payload;
    const code = generateOrganizationCode(name);


    return await ORGANIZATION.create({
        code,
        name,
        ...rest,

        logoUrl: file?.url || null,
        logoPublicId: file?.publicId || null,

        createdBy: user.id
    })
}
exports.getAllOrgaization = async (query, user) => {
    return await ORGANIZATION.getAll(query)
}
exports.getById = async (params, user) => {
    return await ORGANIZATION.getById(params.id)
}
exports.updateOrgaizationLogo = async (params, file, user) => {
    const organization = await ORGANIZATION.getById(params.id);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }
    if (organization.createdBy !== user.id) throw new CustomError("You cannot update this organization", 400)

    return await ORGANIZATION.update(params.id, {
        logoUrl: file?.url || null,
        logoPublicId: file?.publicId || null,
    })
}
exports.updateOrganization = async (params, payload, user) => {
    const organization = await ORGANIZATION.getById(params.id);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }
    if (organization.createdBy !== user.id) throw new CustomError("You cannot update this organization", 400)

    const hasChanges = Object.keys(payload).some(
        (key) => payload[key] !== organization[key]
    );

    if (!hasChanges) {
        throw new CustomError("No changes detected.", 400);
    }
    return await ORGANIZATION.update(params.id, payload)
}
exports.deactivateOrganization = async (params, user) => {
    const organization = await ORGANIZATION.getById(params.id);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }
    if (organization.createdBy !== user.id) throw new CustomError("You cannot update this organization", 400);

    return await ORGANIZATION.update(params.id, { isActive: false });
}
exports.reactivateOrganization = async (params, user) => {
    const organization = await ORGANIZATION.getById(params.id);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }
    if (organization.createdBy !== user.id) throw new CustomError("You cannot update this organization", 400);

    return await ORGANIZATION.update(params.id, { isActive: true });
}
exports.deleteOrganization = async (params, user) => {
    const organization = await ORGANIZATION.getById(params.id);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }
    if (organization.createdBy !== user.id) throw new CustomError("You cannot delete this organization", 400);

    return await ORGANIZATION.update(params.id, { isdeleted: true, isActive: false });
}
exports.restoreOrganization = async (params, user) => {
    const organization = await ORGANIZATION.getById(params.id);
    if (!organization) {
        throw new CustomError("Organization not found or deleted.", 404);
    }
    if (organization.createdBy !== user.id) throw new CustomError("You cannot delete this organization", 400);

    return await ORGANIZATION.update(params.id, { isdeleted: false, isActive: true });
}