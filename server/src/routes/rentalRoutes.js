
const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
    createRentalRequest,
    getMyRentalRequests,
    getIncomingRentalRequests,
    updateRentalRequestStatus,
    markRentalAsReturned,
    cancelRentalRequest,
    getRentalHistory,
    getMyRentalListingHistory,
    archiveRentalRequest,
    getArchivedRentalRequests
} = require("../controllers/rentalController");

// Submit a rental request
router.post("/", verifyToken, createRentalRequest);

// Get logged-in student's rental requests
router.get("/my", verifyToken, getMyRentalRequests);

// Get rental requests received by the logged-in seller
router.get("/incoming", verifyToken, getIncomingRentalRequests);

// Get rental history for the owner's listings
router.get("/owner/history", verifyToken, getMyRentalListingHistory);

// Approve or reject a rental request
router.patch("/:id/status", verifyToken, updateRentalRequestStatus);

// Mark an approved rental as returned
router.patch("/:id/return", verifyToken, markRentalAsReturned);

// Cancel own pending rental request
router.patch("/:id/cancel", verifyToken, cancelRentalRequest);

// Move a returned rental request to history
router.patch("/:id/archive", verifyToken, archiveRentalRequest);

// Get logged-in student's rental history
router.get("/history", verifyToken, getRentalHistory);

// Get archived returned rental requests for the logged-in student
router.get("/my/history", verifyToken, getArchivedRentalRequests);


module.exports = router;
