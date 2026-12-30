const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const s = require("../services");

const path = require("path")
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.create = asyncErrorHandler(async (req, res, next) => {
    const result = await s.create(req.body, req.file, req.user)
    res.status(201).json({
        status: "success",
        message: `${moduleName} created successfully`,
        result
    })
})
exports.getAll = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getAll(req.query, req.user)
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
    const result = await s.updateLogo(req.params, req.file, req.user)
    res.status(200).json({
        status: "success",
        message: `${moduleName} logo updated successfully`,
        result
    })
})
exports.update = asyncErrorHandler(async (req, res, next) => {
    const result = await s.update(req.params, req.body, req.user)
    res.status(200).json({
        status: "success",
        message: `${moduleName} updated successfully`,
        result
    })
})
exports.deactivate = asyncErrorHandler(async (req, res, next) => {
    await s.deactivate(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: `${moduleName} deactivated successfully`,
    })
})
exports.reactivate = asyncErrorHandler(async (req, res, next) => {
    await s.reactivate(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: `${moduleName} reactivated successfully`,
    })
})
exports.delete = asyncErrorHandler(async (req, res, next) => {
    await s.delete(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: `${moduleName} deleted successfully`,
    })
})
exports.restore = asyncErrorHandler(async (req, res, next) => {
    await s.restore(req.params, req.user)
    res.status(200).json({
        status: "success",
        message: `${moduleName} restored successfully`,
    })
})