
const supabase = require("../config/supabase");

// Report a lost or found item
const createItem = async (req, res) => {
    try {
        const {
            item_name,
            description,
            category,
            item_type,
            location
        } = req.body || {};

        if (
            !item_name ||
            !description ||
            !category ||
            !item_type ||
            !location
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        const { data, error } = await supabase
            .from("lost_found")
            .insert([{
                user_id: req.user.id,
                item_name,
                description,
                category,
                item_type,
                location
            }])
            .select()
            .single();

        if (error) {
            throw error;
        }

        return res.status(201).json({
            message: "Item reported successfully.",
            item: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Get all open items
const getAllItems = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("lost_found")
            .select(`
                id,
                item_name,
                description,
                category,
                item_type,
                location,
                status,
                created_at,
                users(full_name)
            `)
            .eq("status", "Open")
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        return res.status(200).json({
            items: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Get items reported by logged-in user
const getMyItems = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("lost_found")
            .select("*")
            .eq("user_id", req.user.id)
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        return res.status(200).json({
            items: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createItem,
    getAllItems,
    getMyItems
};
