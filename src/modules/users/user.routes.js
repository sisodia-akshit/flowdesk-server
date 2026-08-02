const express = require("express");

// const controller = require("./auth.controller");
const { authenticate } = require("../../middleware/auth.middleware");

const router = express.Router();

router.get("/me", authenticate, (req, res) => res.status(200).json({ status: "success", data: req.user }));


module.exports = router;