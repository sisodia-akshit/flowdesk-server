const router = require("express").Router();
const validate = require("../../../middleware/validate");
const verify = require("../authentication/middlewares/verify");
const c = require("./controllers");
const v = require("./validations");

const upload = require("../../../middleware/upload");

router.post("/",
    verify,
    validate(v.createSchema),
    upload("logo"),
    c.create
);

router.get("/", verify, validate(v.getSchema, "query"), c.getAll);
router.get("/:id", verify, c.getById);

router.patch("/:id", verify, validate(v.updateSchema), c.update);
router.patch("/:id/logo", verify, upload("logo"), c.updateLogo);

router.patch("/:id/deactivate", verify, c.deactivate);
router.patch("/:id/activate", verify, c.reactivate);

router.delete("/:id", verify, c.delete);
router.patch("/:id/restore", verify, c.restore);

module.exports = router;