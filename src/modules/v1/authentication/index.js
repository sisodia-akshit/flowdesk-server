const router = require("express").Router();

router.use("/", require("./routes/oauth"));
router.use("/2.0", require("./routes/oauth2"));

module.exports = router;