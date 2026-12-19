require("dotenv").config();

const express = require("express");
const cors = require("cors");
const supabase = require("./config/supabase");
const authRoutes = require("./routes/authRoutes");
const { verifyToken, authorizeRole } = require("./middleware/authMiddleware");
const complaintRoutes = require("./routes/complaintRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const lostFoundRoutes = require("./routes/lostFoundRoutes");
const eventRoutes = require("./routes/eventRoutes");
const marketplaceRoutes = require("./routes/marketplaceRoutes");
const rentalRoutes = require("./routes/rentalRoutes");


const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json({ limit: "10kb" }));

app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/lost-found", lostFoundRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/purchases", require("./routes/purchaseRoutes"));


app.get("/test-db", verifyToken, authorizeRole("admin"), async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from("connection_test")
            .select("*");

        if (error) {
            console.error("Database test error:", error);
            return res.status(500).json({
                message: "Database connection test failed"
            });
        }

        return res.json({
            message: "Supabase database connected successfully!",
            data
        });

    } catch (error) {
        next(error);
    }
});

app.get("/api/auth/profile", verifyToken, (req, res) => {
    res.json({
        message: "Protected route accessed successfully!",
        user: req.user
    });
});

app.get(
    "/api/admin/dashboard",
    verifyToken,
    authorizeRole("admin"),
    (req, res) => {
        res.json({
            message: "Welcome to Admin Dashboard!",
            user: req.user
        });
    }
);


app.get("/", (req, res) => {
    res.send("CampusConnect API is running!");
});

const PORT = process.env.PORT || 5000;

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});


app.use((err, req, res, next) => {
    console.error("Server error:", err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).json({
        message: "Internal server error"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});