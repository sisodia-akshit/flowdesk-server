const express = require("express");
const validate = require("../../middleware/validate.middleware");

const { authenticate, signupAuthenticate } = require("../../middleware/auth.middleware");
const controller = require("./auth.controller");
const { registerSchema, verifyOtpSchema, loginSchema, signupSchema, forgetSchema, resetSchema } = require("./auth.validation");

const router = express.Router();

router.post("/register", validate(registerSchema), controller.register);
router.post("/verify-otp", signupAuthenticate, validate(verifyOtpSchema), controller.verifyOtp);
router.post("/resend-otp", signupAuthenticate, controller.resendOtp);
router.post("/signup", signupAuthenticate, validate(signupSchema), controller.signup);
router.post("/login", validate(loginSchema), controller.login);
router.post("/refresh", controller.refresh);
router.post("/forget", validate(forgetSchema), controller.forget);
router.post("/reset/:token", validate(resetSchema), controller.reset);
router.post("/logout", authenticate, controller.logout);

module.exports = router;