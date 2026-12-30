const router = require("express").Router();

router.use("/health", require("./health"));
router.use("/auth", require("./authentication"));
router.use("/users", require("./user"))
router.use("/organizations", require("./organization"))
router.use("/countries", require("./country"))
router.use("/locations", require("./location"))
router.use("/logs", require("./monitoringLogs"));

module.exports = router;