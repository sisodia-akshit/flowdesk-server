const express = require("express");

const controller = require("./auth.controller");
const validate = require("../../middleware/validate.middleware");
const { registerSchema, verifyOtpSchema, resendOtpSchema, loginSchema } = require("./auth.validation");

const router = express.Router();

router.post("/register", validate(registerSchema), controller.register);
router.post("/verify-otp", validate(verifyOtpSchema), controller.verifyOtp);
router.post("/resend-otp", validate(resendOtpSchema), controller.resendOtp);
router.post("/login", validate(loginSchema), controller.login);

module.exports = router;