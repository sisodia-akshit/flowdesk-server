const router = require("express").Router();
const validate = require("../../../middleware/validate");
const verify = require("../authentication/middlewares/verify");
const c = require("./controllers");
const v = require("./validations");

router.post("/",
    verify,
    authorize("permission:create"),
    validate(v.createSchema),
    c.create
);

router.get("/", verify, authorize("permission:readAll"), validate(v.getSchema, "query"), c.getAll);
router.get("/options", verify, authorize("permission:readOptions"), validate(v.getOptionsSchema, "query"), c.getAllOptions);
router.get("/:id", verify, authorize("permission:read"), validate(v.idParamSchema, "params"), c.getById);

router.patch("/:id", verify, authorize("permission:update"), validate(v.idParamSchema, "params"), validate(v.updateSchema), c.update);

router.delete("/:id", verify, authorize("permission:delete"), validate(v.idParamSchema, "params"), c.delete);

module.exports = router;
