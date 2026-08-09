const asyncErrorHandler = require("../../shared/errors/asyncErrorHandler");
const USER_SERVICES = require("./user.service");


const getMe = asyncErrorHandler(async (req, res) => {
    res.status(200).json({
        status: "success",
        data: req.user,
    })
});
const getAll = asyncErrorHandler(async (req, res, next) => {
    const result = await USER_SERVICES.findAll(req.query, req.user)
    res.status(200).json({
        status: "success",
        data: result
    })
})
const getById = asyncErrorHandler(async (req, res) => {
    const { id } = req.params;
    const result = await USER_SERVICES.getById(id)
    res.status(200).json({
        status: "success",
        data: sanitizeUser(req.user)
    })
});
const updateMe = asyncErrorHandler(async (req, res) => {
    await USER_SERVICES.updateMe(req.body, req.user)
    res.status(200).json({
        status: "success",
        data: "Profile Updated Successfully"
    })
});

const controller = {
    getMe,
    getAll,
    getById,
    updateMe,
}

module.exports = controller