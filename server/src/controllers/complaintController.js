
const supabase = require("../config/supabase");

const createComplaint = async (req, res) => {
    try {
        const { title, description, category } = req.body || {};

        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof category !== "string" ||
            !title.trim() ||
            !description.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const allowedCategories = [
            "Electricity",
            "Water",
            "Cleanliness",
            "Infrastructure",
            "Other"
        ];

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Invalid complaint category"
            });
        }

        const { data, error } = await supabase
            .from("complaints")
            .insert([{
                user_id: req.user.id,
                title: title.trim(),
                description: description.trim(),
                category
            }])
            .select()
            .single();

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        res.status(201).json({
            message: "Complaint submitted successfully",
            complaint: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

const getMyComplaints = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("complaints")
            .select("*")
            .eq("user_id", req.user.id)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        res.status(200).json({
            complaints: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

const getAllComplaints = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("complaints")
            .select(`
                id,
                title,
                description,
                category,
                status,
                created_at,
                users (
                    full_name,
                    email
                )
            `)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        res.status(200).json({
            complaints: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

const updateComplaintStatus = async (req, res) => {
    try {
        const { id } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({
                message: "Invalid complaint ID"
            });
        }

        const { status } = req.body || {};

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Resolved"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid complaint status"
            });
        }

        const { data, error } = await supabase
            .from("complaints")
            .update({ status })
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        if (!data) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        res.status(200).json({
            message: "Complaint status updated successfully",
            complaint: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    createComplaint,
    getMyComplaints,
    getAllComplaints,
    updateComplaintStatus
};
