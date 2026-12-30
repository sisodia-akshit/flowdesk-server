const router = require("express").Router();

router.use("/health", require("./health"));
router.use("/auth", require("./authentication"));
router.use("/users", require("./user"))

// organization routes
router.use("/organizations", require("./organization"))
router.use("/roles", require("./role"))
router.use("/permissions", require("./permission"))
router.use("/business-units", require("./businessUnit"))
router.use("/countries", require("./country"))
router.use("/departments", require("./department"))
router.use("/designations", require("./designation"))
router.use("/locations", require("./location"))
router.use("/employees", require("./employee"))

// owner 
router.use("/logs", require("./monitoringLogs"));

module.exports = router;