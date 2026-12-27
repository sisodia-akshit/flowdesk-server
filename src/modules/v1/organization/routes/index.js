const router = require("express").Router();
const validate = require("../../../../middleware/validate");
const verify = require("../../authentication/middlewares/verify");
const c = require("../controllers");
const v = require("../validations");

const upload = require("../../../../middleware/upload");

router.post("/",
    verify,
    upload("logo"),
    validate(v.createOrganizationSchema),
    c.create
);

router.get("/", verify, validate(v.getOrganizationsSchema, "query"), c.getAll);
router.get("/:id", verify, c.getById);

router.patch("/:id", verify, validate(v.updateOrganizationSchema), c.update);
router.patch("/:id/logo", verify, upload("logo"), c.updateLogo);

router.patch("/:id/deactivate", verify, c.deactivate);
router.patch("/:id/activate", verify, c.reactivate);

router.delete("/:id", verify, c.delete);
router.patch("/:id/restore", verify, c.restore);

module.exports = router;