const router = require("express").Router();
const validate = require("../../../middleware/validate");
const verify = require("../authentication/middlewares/verify");
const c = require("./controllers");
const v = require("./validations");

router.post("/",
    verify,
    validate(v.createSchema),
    c.create
);

router.get("/", verify, validate(v.getSchema, "query"), c.getAll);
router.get("/options", verify, validate(v.getOptionsSchema, "query"), c.getAllOptions);
router.get("/:id", verify, validate(v.idParamSchema, "params"), c.getById);

router.patch("/:id", verify, validate(v.idParamSchema, "params"), validate(v.updateSchema), c.update);

router.patch("/:id/deactivate", verify, validate(v.idParamSchema, "params"), c.deactivate);
router.patch("/:id/activate", verify, validate(v.idParamSchema, "params"), c.reactivate);

router.delete("/:id", verify, validate(v.idParamSchema, "params"), c.delete);
router.patch("/:id/restore", verify, validate(v.idParamSchema, "params"), c.restore);

module.exports = router;
