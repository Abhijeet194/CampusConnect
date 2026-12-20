const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const { uploadMarketplaceImage } = require("../controllers/marketplaceImageController");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
    createListing,
    getAllListings,
    getMyListings,
    getListingById,
    updateListing,
    deleteListing,
    resellListing,
    permanentlyDeleteListing
} = require("../controllers/marketplaceController");

// Create a listing
router.post("/", verifyToken, createListing);

// Get all available listings
router.get("/", verifyToken, getAllListings);

// Get logged-in student's listings
router.get("/my", verifyToken, getMyListings);

// Get listing details by ID
router.get("/:id", verifyToken, getListingById);

// Update own listing
router.put("/:id", verifyToken, updateListing);

// Remove own listing
router.delete("/:id", verifyToken, deleteListing);

router.patch("/:id/resell", verifyToken, resellListing);

router.delete("/:id/permanent", verifyToken, permanentlyDeleteListing);

router.post(
    "/upload-image",
    verifyToken,
    upload.single("image"),
    uploadMarketplaceImage
);

module.exports = router;
