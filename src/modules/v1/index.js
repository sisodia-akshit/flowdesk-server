const router = require("express").Router();

router.use("/health", require("./health"));
router.use("/auth", require("./authentication/routes"));
router.use("/users", require("./users/routes"))

module.exports = router;