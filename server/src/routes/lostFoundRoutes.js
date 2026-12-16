const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
    createItem,
    getAllItems,
    getMyItems,
    deleteItem
} = require("../controllers/lostFoundController");

router.post("/", verifyToken, createItem);

router.get("/", verifyToken, getAllItems);

router.get("/my", verifyToken, getMyItems);

router.delete("/:id", verifyToken, deleteItem);

module.exports = router;