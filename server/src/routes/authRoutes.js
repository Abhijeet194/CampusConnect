const express = require("express");
const router = express.Router();

const { register, login, updateProfile } = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);

// Update logged-in user's profile
router.patch("/profile", verifyToken, updateProfile);

module.exports = router;