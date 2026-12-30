const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const s = require("../services");

const moduleName = "employee";

exports.create = asyncErrorHandler(async (req, res, next) => {
    const result = await s.create(req.body, req.user);
    res.status(201).json({
        status: "success",
        message: `${moduleName} created successfully`,
        result,
    });
});

exports.getAll = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getAll(req.query, req.user);
    res.status(200).json({
        status: "success",
        result,
    });
});

exports.getAllOptions = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getAllOptions(req.query, req.user);
    res.status(200).json({
        status: "success",
        result,
    });
});

exports.getById = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getById(req.params, req.user);
    res.status(200).json({
        status: "success",
        result,
    });
});

exports.update = asyncErrorHandler(async (req, res, next) => {
    const result = await s.update(req.params, req.body, req.user);
    res.status(200).json({
        status: "success",
        message: `${moduleName} updated successfully`,
        result,
    });
});

exports.getRoles = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getRoles(req.params, req.user);
    res.status(200).json({
        status: "success",
        result,
    });
});

exports.syncRoles = asyncErrorHandler(async (req, res, next) => {
    const result = await s.syncRoles(req.params, req.body, req.user);
    res.status(200).json({
        status: "success",
        message: `${moduleName} roles updated successfully`,
        result,
    });
});

exports.removeRole = asyncErrorHandler(async (req, res, next) => {
    await s.removeRole(req.params, req.user);
    res.status(200).json({
        status: "success",
        message: `role removed from ${moduleName} successfully`,
    });
});

exports.getPermissions = asyncErrorHandler(async (req, res, next) => {
    const result = await s.getPermissions(req.params, req.user);
    res.status(200).json({
        status: "success",
        result,
    });
});

exports.deactivate = asyncErrorHandler(async (req, res, next) => {
    await s.deactivate(req.params, req.user);
    res.status(200).json({
        status: "success",
        message: `${moduleName} deactivated successfully`,
    });
});

exports.reactivate = asyncErrorHandler(async (req, res, next) => {
    await s.reactivate(req.params, req.user);
    res.status(200).json({
        status: "success",
        message: `${moduleName} reactivated successfully`,
    });
});

exports.delete = asyncErrorHandler(async (req, res, next) => {
    await s.delete(req.params, req.user);
    res.status(200).json({
        status: "success",
        message: `${moduleName} deleted successfully`,
    });
});

exports.restore = asyncErrorHandler(async (req, res, next) => {
    await s.restore(req.params, req.user);
    res.status(200).json({
        status: "success",
        message: `${moduleName} restored successfully`,
    });
});
