const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const s = require("../services");

exports.create = asyncErrorHandler(async (req, res, next) => {
    const result = await s.createOrgaization(req.body, req.file, req.user)
    res.status(201).json({
        status: "success",
        message: "organization created successfully",
        result
    })
})
exports.getAll = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getAllOrgaization(req.query, req.user)
    res.status(200).json({
        status: "success",
        result
    })
})
exports.getById = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getById(req.query, req.user)
    res.status(200).json({
        status: "success",
        result
    })
})
exports.updateLogo = asyncErrorHandler(async (req, res, next) => {
    const result = await s.updateOrgaizationLogo(req.params, req.file, req.user)
    res.status(200).json({
        status: "success",
        message: "organization updated successfully",
        result
    })
})
exports.update = asyncErrorHandler(async (req, res, next) => {
    const result = await s.updateOrganization(req.params, req.body, req.user)
    res.status(200).json({
        status: "success",
        message: "organization updated successfully",
        result
    })
})
exports.deactivate = asyncErrorHandler(async (req, res, next) => {
    await s.deactivateOrganization(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: "organization deactivated successfully",
    })
})
exports.reactivate = asyncErrorHandler(async (req, res, next) => {
    await s.reactivateOrganization(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: "organization reactivated successfully",
    })
})
exports.delete = asyncErrorHandler(async (req, res, next) => {
    await s.deleteOrganization(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: "organization deleted successfully",
    })
})
exports.restore = asyncErrorHandler(async (req, res, next) => {
    await s.restoreOrganization(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: "organization restored successfully",
    })
})