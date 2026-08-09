const express = require("express");

// const controller = require("./auth.controller");
const { authenticate } = require("../../middleware/auth.middleware");
const { sanitizeUser } = require("../../utils/sanitize");
const controller = require("./user.controller");
const validate = require("../../middleware/validate.middleware");
const { updateMeSchema } = require("./user.validation");

const router = express.Router();

router.get("/me", authenticate, controller.getMe);
router.get("/", authenticate, controller.getAll);
router.put("/", authenticate, validate(updateMeSchema), controller.updateMe);
router.get("/:id", authenticate, controller.getById);


module.exports = router;