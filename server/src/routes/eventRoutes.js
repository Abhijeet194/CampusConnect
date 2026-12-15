const express = require("express");
const router = express.Router();

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const {
    getAllEvents,
    createEvent
} = require("../controllers/eventController");

router.get("/", verifyToken, getAllEvents);

router.post(
    "/",
    verifyToken,
    authorizeRole("admin"),
    createEvent
);

module.exports = router;