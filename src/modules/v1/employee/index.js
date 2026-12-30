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

router.get("/:id/roles", verify, validate(v.idParamSchema, "params"), c.getRoles);
router.put("/:id/roles", verify, validate(v.idParamSchema, "params"), validate(v.syncRolesSchema), c.syncRoles);
router.delete("/:id/roles/:roleId", verify, validate(v.roleParamSchema, "params"), c.removeRole);
router.get("/:id/permissions", verify, validate(v.idParamSchema, "params"), c.getPermissions);

router.patch("/:id/deactivate", verify, validate(v.idParamSchema, "params"), c.deactivate);
router.patch("/:id/activate", verify, validate(v.idParamSchema, "params"), c.reactivate);

router.delete("/:id", verify, validate(v.idParamSchema, "params"), c.delete);
router.patch("/:id/restore", verify, validate(v.idParamSchema, "params"), c.restore);

module.exports = router;
