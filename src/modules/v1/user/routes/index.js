const router = require("express").Router();
const controllers = require("../controllers");
// const { authenticate } = require("../../middleware/auth.middleware");
const validate = require("../../../../middleware/validate");
const validations = require("../validations");
const verify = require("../../authentication/middlewares/verify");

router.get("/me", verify, controllers.getMe);
router.get("/", verify, controllers.getAll);
router.put("/", verify, validate(validations.updateMeSchema), controllers.updateMe);
router.get("/:id", verify, controllers.getById);


module.exports = router;