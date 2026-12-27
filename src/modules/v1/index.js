const router = require("express").Router();

router.use("/health", require("./health"));
router.use("/auth", require("./authentication/routes"));
router.use("/users", require("./user/routes"))
router.use("/organizations", require("./organization/routes"))
router.use("/locations", require("./location/routes"))
router.use("/logs", require("./monitoringLogs/routes"));

module.exports = router;