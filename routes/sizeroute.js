const express = require("express");
const router = express.Router();
// const {doubleSubmit} = require("../middleware/doublesubmit.js");
const {
    getAllSizes,
    addSize,
    getSize,
    updateSize,
    deleteSize
} = require("../controllers/sizecontroller.js");

const { verifyJWT } = require("../middleware/jwtauthMiddleware.js");
router.post(
    "/size",
    verifyJWT,
    addSize
);

router.get("/size", getAllSizes);

router.get("/size/:id", getSize);

router.put(
    "/size/:id",
    verifyJWT, 
    updateSize
);

router.delete("/size/:id", verifyJWT, deleteSize);

module.exports = router;
