const router = require("express").Router();
const { authenticate, signupAuthenticate } = require("../../../../middleware/authenticate");
const controllers = require("../controllers")
const validate = require("../../../../middleware/validate");
const validations = require("../validations");

router.post("/register", validate(validations.registerSchema), controllers.register);
router.post("/verify-otp", signupAuthenticate, validate(validations.verifyOtpSchema), controllers.verifyOtp);
router.post("/resend-otp", signupAuthenticate, controllers.resendOtp);
router.post("/signup", signupAuthenticate, validate(validations.signupSchema), controllers.signup);
router.post("/login", validate(validations.loginSchema), controllers.login);
router.post("/refresh", controllers.refresh);
router.post("/forget", validate(validations.forgetSchema), controllers.forget);
router.post("/reset/:token", validate(validations.resetSchema), controllers.reset);
router.post("/logout", authenticate, controllers.logout);

module.exports = router;