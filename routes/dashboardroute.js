const express = require("express");
const { verifyJWT } = require("../middleware/jwtauthMiddleware.js");
const {countAllDocuments} = require("../controllers/dashboardController");
const router = express.Router();

router.get("/dashboard", verifyJWT("admin"), countAllDocuments); 

module.exports = router;