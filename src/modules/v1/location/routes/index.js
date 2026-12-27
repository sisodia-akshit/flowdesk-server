const router = require("express").Router();

router.use("/countries", require("./countries"));

module.exports = router;