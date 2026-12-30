const router = require("express").Router();
const controllers = require("./controllers")
const verifyClient = require("../authentication/middlewares/verifyClient");

router.get("/", verifyClient("logs:read"), controllers.getLogs)

module.exports = router;