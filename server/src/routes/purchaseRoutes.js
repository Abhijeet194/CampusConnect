const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
    createPurchaseRequest,
    getMyPurchaseRequests,
    getIncomingPurchaseRequests,
    updatePurchaseRequestStatus,
    cancelPurchaseRequest,
    archivePurchaseRequest,
    getPurchaseRequestHistory
} = require("../controllers/purchaseController");

// Submit a purchase request
router.post("/", verifyToken, createPurchaseRequest);

// Get purchase requests made by logged-in student
router.get("/my", verifyToken, getMyPurchaseRequests);

// Get archived purchase requests
router.get("/history", verifyToken, getPurchaseRequestHistory);

// Get purchase requests received by logged-in seller
router.get("/incoming", verifyToken, getIncomingPurchaseRequests);

// Approve or reject a purchase request
router.patch("/:id/status", verifyToken, updatePurchaseRequestStatus);

router.patch("/:id/cancel", verifyToken, cancelPurchaseRequest);

// Move an approved purchase request to history
router.patch("/:id/archive", verifyToken, archivePurchaseRequest);

module.exports = router;