const router = require("express").Router();
const controllers = require("../controllers")
const verify = require("../../../../middleware/verify");
const validate = require("../../../../middleware/validate");
const validations = require("../validations");

router.post("/scope", verify, validate(validations.registerScopeSchema), controllers.registerScope);
router.get("/scope", verify, controllers.getAllScopes);
// router.put("/scope", verify, validate(validations.updateScopeSchema), controllers.registerScope);
router.post("/client", verify, validate(validations.registerClientSchema), controllers.registerClient);
// router.put("/client", verify, validate(validations.updateClientSchema), controllers.registerClient);
// router.post("/register-client-scope", verify, validate(validations.registerSchema), controllers.registerClientScope);
router.post("/generate-tokens", validate(validations.generateTokenSchema), controllers.generateClientTokens);


module.exports = router;