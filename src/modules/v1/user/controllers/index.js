const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const services = require("../services");

const path = require("path")
const moduleName = path.basename(path.resolve(__dirname, ".."));

exports.uploadAvatar = asyncErrorHandler(async (req, res) => {
    await services.uploadAvatar(req.params, req.file, req.user)
    res.status(200).json({
        status: "success",
        message: `Avatar updated successfully`,
    })
});
exports.getMe = asyncErrorHandler(async (req, res) => {
    res.status(200).json({
        status: "success",
        data: req.user,
    })
});
exports.getAll = asyncErrorHandler(async (req, res, next) => {
    const result = await services.findAll(req.query, req.user)
    res.status(200).json({
        status: "success",
        result
    })
})
exports.getById = asyncErrorHandler(async (req, res) => {
    const { id } = req.params;
    const result = await services.findById(id);
    res.status(200).json({
        status: "success",
        result,
    });
});
exports.updateMe = asyncErrorHandler(async (req, res) => {
    await services.updateMe(req.body, req.user)
    res.status(200).json({
        status: "success",
        message: `Profile updated successfully`
    })
});