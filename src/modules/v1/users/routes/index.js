const router = require("express").Router();
const controllers = require("../controllers");
// const { authenticate } = require("../../middleware/auth.middleware");
const validate = require("../../../../middleware/validate");
const validations = require("../validations");
const { authenticate } = require("../../../../middleware/authenticate");

router.get("/me", authenticate, controllers.getMe);
router.get("/", authenticate, controllers.getAll);
router.put("/", authenticate, validate(validations.updateMeSchema), controllers.updateMe);
router.get("/:id", authenticate, controllers.getById);


module.exports = router;