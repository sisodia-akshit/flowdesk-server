const router = require("express").Router();
const controllers = require("../controllers")
const verifyClient = require("../../authentication/middlewares/verifyClient");

router.get("/", verifyClient, controllers.getLogs)

module.exports = router;