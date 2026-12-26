const router = require("express").Router();
const controllers = require("../controllers")
const verify = require("../../../../middleware/verify");
const verifySignup = require("../middlewares/verifySignup");
const verifyRefresh = require("../middlewares/verifyRefresh");
const validate = require("../../../../middleware/validate");
const validations = require("../validations");

router.post("/register", validate(validations.registerSchema), controllers.register);
router.post("/verify-otp", verifySignup, validate(validations.verifyOtpSchema), controllers.verifyOtp);
router.post("/resend-otp", verifySignup, controllers.resendOtp);
router.post("/signup", verifySignup, validate(validations.signupSchema), controllers.signup);
router.post("/login", validate(validations.loginSchema), controllers.login);
router.post("/refresh", verifyRefresh, controllers.refresh);
router.post("/forget", validate(validations.forgetSchema), controllers.forget);
router.post("/reset/:token", validate(validations.resetSchema), controllers.reset);
router.post("/logout", verify, controllers.logout);

module.exports = router;