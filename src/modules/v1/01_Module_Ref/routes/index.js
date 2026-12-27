const router = require("express").Router();
const verify = require("../../authentication/middlewares/verify");
const validate = require("../../../../middleware/validate");
const c = require("../controllers")
const v = require("../validations")

router.post("/", verify, validate(v.createSchema), c.create);

module.exports = router;