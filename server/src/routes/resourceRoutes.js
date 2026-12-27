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
    updateBookingStatus,
    createResource,
    deleteResource
} = require("../controllers/resourceController");

router.get("/", verifyToken, getResources);
// Admin-only resource management
router.post(
    "/",
    verifyToken,
    authorizeRole("admin"),
    createResource
);

router.delete(
    "/:id",
    verifyToken,
    authorizeRole("admin"),
    deleteResource
);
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