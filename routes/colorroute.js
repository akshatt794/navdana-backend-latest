const express = require("express");
const router = express.Router();
const { addColor, getAllColors, getColor, updateColor, deleteColor } = require("../controllers/colorcontroller.js")
// const {doubleSubmit} = require("../middleware/doublesubmit.js");

const { verifyJWT } = require("../middleware/jwtauthMiddleware.js");
router.post(
    "/color",
    verifyJWT,
    addColor
);

router.get("/color", getAllColors);

router.get("/color/:id", getColor);

router.put(
    "/color/:id",
    verifyJWT, 
    updateColor
);

router.delete("/color/:id", verifyJWT, deleteColor);

module.exports = router;
