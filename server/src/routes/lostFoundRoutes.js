const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
    createItem,
    getAllItems,
    getMyItems,
    deleteItem
} = require("../controllers/lostFoundController");

const upload = require("../middleware/uploadMiddleware");

const {
    uploadLostFoundImage
} = require("../controllers/lostFoundImageController");

router.post("/", verifyToken, createItem);

router.get("/", verifyToken, getAllItems);

router.get("/my", verifyToken, getMyItems);

router.delete("/:id", verifyToken, deleteItem);

router.post(
    "/upload-image",
    verifyToken,
    upload.single("image"),
    uploadLostFoundImage
);

module.exports = router;