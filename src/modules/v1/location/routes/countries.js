const router = require("express").Router();
const verify = require("../../authentication/middlewares/verify");
const c = require("../controllers/countries")

router.get("/", verify, c.getCountries);
router.get("/:country", verify, c.getStatesByCountryCode);
router.get("/:country/:state", verify, c.getCitiesByStateCode);

module.exports = router;