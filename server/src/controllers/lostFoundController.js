const supabase = require("../config/supabase");

// Report a lost or found item
const createItem = async (req, res) => {
    try {
        const {
            item_name,
            description,
            category,
            item_type,
            location,
            contact_phone,
            image_url
        } = req.body || {};

        if (
            !item_name ||
            !description ||
            !category ||
            !item_type ||
            !location ||
            !contact_phone
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (!/^\+?[0-9]{10,14}$/.test(contact_phone)) {
    return res.status(400).json({
        message: "Enter a valid mobile number."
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
                location,
                contact_phone,
                image_url: image_url || null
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
                user_id,
                item_name,
                description,
                category,
                item_type,
                location,
                contact_phone,
                image_url,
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

// Delete a lost or found item
const deleteItem = async (req, res) => {
    try {
        let query = supabase
            .from("lost_found")
            .delete()
            .eq("id", req.params.id);

        // Every user can delete only their own reports
        query = query.eq("user_id", req.user.id);

        const { data, error } = await query.select("id");

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            return res.status(404).json({
                message: "Item not found or you don't have permission to delete it."
            });
        }

        return res.status(200).json({
            message: "Item deleted successfully."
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
    getMyItems,
    deleteItem
};
