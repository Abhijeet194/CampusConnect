const supabase = require("../config/supabase");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const register = async (req, res) => {
    try {
        const {
            full_name,
            email,
            mobile_number,
            password,
            role
        } = req.body || {};

        // Validate required fields
        if (
            typeof full_name !== "string" ||
            typeof email !== "string" ||
            typeof mobile_number !== "string" ||
            typeof password !== "string" ||
            typeof role !== "string" ||
            !full_name.trim() ||
            !email.trim() ||
            !password ||
            !/^[6-9]\d{9}$/.test(mobile_number)
        ) {
            return res.status(400).json({
                message: "All fields are required. Enter a valid 10-digit Indian mobile number."
            });
        }

        // Only student and faculty registration allowed
        if (!["student", "faculty"].includes(role)) {
            return res.status(400).json({
                message: "Invalid registration role"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Hash password
        const password_hash = await bcrypt.hash(password, 12);

        // Save user in Supabase
        const { data, error } = await supabase
            .from("users")
            .insert([{
                full_name: full_name.trim(),
                email: email.trim().toLowerCase(),
                mobile_number,
                password_hash,
                role
            }])
            .select("id, full_name, email, mobile_number, role")
            .single();

        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    message: "Email or mobile number already registered"
                });
            }

            console.error("Registration database error:", error);

            return res.status(500).json({
                message: "Registration failed. Please try again later."
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: data.id, role: data.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(201).json({
            message: "Registration successful",
            token,
            user: data
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Server error. Please try again later."
        });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
) {
    return res.status(400).json({
        message: "Email and password are required"
    });
}

        // Find user by email
        const { data, error } = await supabase
            .from("users")
            .select("id, full_name, email, mobile_number, password_hash, role")
            .ilike("email", email.trim())
            .maybeSingle();

        if (error) {
    console.error("Login database error:", error);

    return res.status(500).json({
        message: "Login failed. Please try again later."
    });
}

        // Check whether user exists
        if (!data) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password with stored hash
        const isPasswordValid = await bcrypt.compare(
            password,
            data.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: data.id, role: data.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: data.id,
                full_name: data.full_name,
                email: data.email,
                mobile_number: data.mobile_number,
                role: data.role
            }
        });

    } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
        message: "Server error. Please try again later."
    });
}
};

const updateProfile = async (req, res) => {
    try {
        const { full_name, mobile_number } = req.body || {};

        if (
            typeof full_name !== "string" ||
            typeof mobile_number !== "string" ||
            !full_name.trim() ||
            !/^[6-9]\d{9}$/.test(mobile_number.trim())
        ) {
            return res.status(400).json({
                message: "Enter a valid name and 10-digit Indian mobile number."
            });
        }

        const { data, error } = await supabase
            .from("users")
            .update({
                full_name: full_name.trim(),
                mobile_number: mobile_number.trim()
            })
            .eq("id", req.user.id)
            .select("id, full_name, email, mobile_number, role")
            .maybeSingle();

        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    message: "This mobile number is already registered."
                });
            }

            console.error("Profile update database error:", error);

            return res.status(500).json({
                message: "Profile update failed. Please try again later."
            });
        }

        if (!data) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully.",
            user: data
        });

    } catch (error) {
        console.error("Profile update error:", error);

        return res.status(500).json({
            message: "Server error. Please try again later."
        });
    }
};

module.exports = { register, login, updateProfile };
