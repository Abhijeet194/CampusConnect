
const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. No token provided."
            });
        }

        const parts = authHeader.split(" ");

        if (parts.length !== 2 || !parts[1]) {
            return res.status(401).json({
                message: "Invalid authorization header"
            });
        }

        const token = parts[1];

        // Verify JWT
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing from environment variables.");

            return res.status(500).json({
                message: "Server configuration error"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (
            !decoded.id ||
            !["student", "faculty", "admin"].includes(decoded.role)
        ) {
            return res.status(401).json({
                message: "Invalid token payload"
            });
        }

        // Store user information in request
        req.user = decoded;

        next();

    } catch {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

const authorizeRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access forbidden. You do not have permission."
            });
        }

        next();
    };
};

module.exports = {
    verifyToken,
    authorizeRole
};
