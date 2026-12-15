
const express = require("express");
const router = express.Router();

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const {
    createComplaint,
    getMyComplaints,
    getAllComplaints,
    updateComplaintStatus
} = require("../controllers/complaintController");

router.post("/", verifyToken, createComplaint);

router.get("/my", verifyToken, getMyComplaints);

router.get(
    "/all",
    verifyToken,
    authorizeRole("admin"),
    getAllComplaints
);

router.patch(
    "/:id/status",
    verifyToken,
    authorizeRole("admin"),
    updateComplaintStatus
);

module.exports = router;
