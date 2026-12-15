const express = require("express");
const router = express.Router();

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const {
    getResources,
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBookingStatus
} = require("../controllers/resourceController");

router.get("/", verifyToken, getResources);
router.post("/book", verifyToken, createBooking);
router.get("/my", verifyToken, getMyBookings);
router.get(
    "/all",
    verifyToken,
    authorizeRole("admin"),
    getAllBookings
);

router.patch(
    "/:id/status",
    verifyToken,
    authorizeRole("admin"),
    updateBookingStatus
);

module.exports = router;