const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const s = require("../services");

exports.create = asyncErrorHandler(async (req, res, next) => {
    const result = await s.create(req.body, req.user)
    res.status(201).json({
        status: "success",
        message: "organization created successfully",
        result
    })
})
