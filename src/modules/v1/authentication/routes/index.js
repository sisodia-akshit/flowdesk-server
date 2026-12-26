const router = require("express").Router();

router.use("/", require("./oauth"));
router.use("/2.0", require("./oauth2"));

module.exports = router;