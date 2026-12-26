const router = require("express").Router();
const c = require("../controllers")
const verify = require("../../../../middleware/verify");
const validate = require("../../../../middleware/validate");
const v = require("../validations");
const verifyClientRefresh = require("../middlewares/verifyClientRefresh");

router.post("/scope", verify, validate(v.registerScopeSchema), c.registerScope);
router.get("/scope", verify, c.getAllScopes);
// router.put("/scope", verify, validate(v.updateScopeSchema), c.registerScope);
router.post("/client", verify, validate(v.registerClientSchema), c.registerClient);
// router.put("/client", verify, validate(v.updateClientSchema), c.registerClient);
// router.post("/register-client-scope", verify, validate(v.registerSchema), c.registerClientScope);
router.post("/generate-tokens", validate(v.generateTokenSchema), c.generateClientTokens);
router.get("/refresh", verifyClientRefresh, c.refreshClientTokens);


module.exports = router;