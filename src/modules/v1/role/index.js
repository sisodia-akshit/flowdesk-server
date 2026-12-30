const router = require("express").Router();
const authorize = require("../../../middleware/authorize");
const validate = require("../../../middleware/validate");
const verify = require("../authentication/middlewares/verify");
const c = require("./controllers");
const v = require("./validations");

router.post("/",
    verify,
    authorize("role:create"),
    validate(v.createSchema),
    c.create
);

router.get("/", verify, authorize("role:readAll"), validate(v.getSchema, "query"), c.getAll);
router.get("/options", verify, authorize("role:readOptions"), validate(v.getOptionsSchema, "query"), c.getAllOptions);
router.get("/:id", verify, authorize("role:read"), validate(v.idParamSchema, "params"), c.getById);

router.patch("/:id", verify, authorize("role:update"), validate(v.idParamSchema, "params"), validate(v.updateSchema), c.update);

router.get("/:id/permissions", verify, authorize("role:readPermissions"), validate(v.idParamSchema, "params"), c.getPermissions);
router.put("/:id/permissions", verify, authorize("role:updatePermissions"), validate(v.idParamSchema, "params"), validate(v.syncPermissionsSchema), c.syncPermissions);
router.delete("/:id/permissions/:permissionId", verify, authorize("role:deletePermission"), validate(v.permissionParamSchema, "params"), c.removePermission);

router.patch("/:id/deactivate", verify, authorize("role:deactivate"), validate(v.idParamSchema, "params"), c.deactivate);
router.patch("/:id/activate", verify, authorize("role:activate"), validate(v.idParamSchema, "params"), c.reactivate);

router.delete("/:id", verify, authorize("role:delete"), validate(v.idParamSchema, "params"), c.delete);
router.patch("/:id/restore", verify, authorize("role:restore"), validate(v.idParamSchema, "params"), c.restore);

module.exports = router;
