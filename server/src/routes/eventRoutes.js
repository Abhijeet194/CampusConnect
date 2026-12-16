const express = require("express");
const router = express.Router();

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const {
    getAllEvents,
    getMyEvents,
    createEvent 
} = require("../controllers/eventController");

router.get("/", verifyToken, getAllEvents);
router.get("/my", verifyToken, getMyEvents);

router.post(
    "/",
    verifyToken,
    authorizeRole("admin", "faculty"),
    createEvent
);

module.exports = router;