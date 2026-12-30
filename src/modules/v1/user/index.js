const router = require("express").Router();
const c = require("./controllers");
// const { authenticate } = require("../../middleware/auth.middleware");
const validate = require("../../../middleware/validate");
const v = require("./validations");
const verify = require("../authentication/middlewares/verify");
const upload = require("../../../middleware/upload");

router.get("/me", verify, c.getMe);
router.patch("/me/avatar", verify, upload("avatar"), c.uploadAvatar);

router.get("/", verify, c.getAll);
router.put("/", verify, validate(v.updateMeSchema), c.updateMe);
router.get("/:id", verify, c.getById);


module.exports = router;