const router = require("express").Router();

router.use("/health", require("./health"));
router.use("/auth", require("./authentication/routes"));
router.use("/users", require("./users/routes"))
router.use("/logs", require("./monitoringLogs/routes"));

module.exports = router;