const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const services = require("../services");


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
        data: result
    })
})
exports.getById = asyncErrorHandler(async (req, res) => {
    const { id } = req.params;
    const result = await services.findById(id);
    res.status(200).json({
        status: "success",
        data: result,
    });
});
exports.updateMe = asyncErrorHandler(async (req, res) => {
    await USER_SERVICES.updateMe(req.body, req.user)
    res.status(200).json({
        status: "success",
        data: "Profile Updated Successfully"
    })
});