const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "FlowDesk API is running",
    });
});
router.get("/test", async (req, res, next) => {
    const { error } = req.body;
    if (error) {
        return next(new CustomError(error, 400));
    }

    res.status(200).json({
        status: "success",
        message: "ok"
    })
});

module.exports = router;