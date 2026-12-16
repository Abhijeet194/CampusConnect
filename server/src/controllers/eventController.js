
const supabase = require("../config/supabase");

// Get all events
const getAllEvents = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("events")
            .select(`
                id,
                title,
                description,
                category,
                event_date,
                event_time,
                location,
                created_at,
                users(full_name)
            `)
            .order("event_date", { ascending: true });

        if (error) {
            throw error;
        }
        return res.status(200).json({
            events: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Get events created by the logged-in user
const getMyEvents = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("events")
            .select(`
                id,
                title,
                description,
                category,
                event_date,
                event_time,
                location,
                created_at
            `)
            .eq("organizer_id", req.user.id)
            .order("event_date", { ascending: true });

        if (error) {
            throw error;
        }

        return res.status(200).json({
            events: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Create event (admin only)
const createEvent = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            event_date,
            event_time,
            location
        } = req.body || {};

        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof category !== "string" ||
            typeof event_date !== "string" ||
            typeof event_time !== "string" ||
            typeof location !== "string" ||
            !title.trim() ||
            !description.trim() ||
            !event_date.trim() ||
            !event_time.trim() ||
            !location.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        const allowedCategories = [
            "Technical",
            "Cultural",
            "Sports",
            "Workshop",
            "Other"
        ];

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Invalid event category."
            });
        }

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

        const parsedDate = new Date(`${event_date}T00:00:00Z`);

        if (
            !dateRegex.test(event_date) ||
            isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== event_date
        ) {
            return res.status(400).json({
                message: "Invalid event date."
            });
        }

        if (!timeRegex.test(event_time)) {
            return res.status(400).json({
                message: "Invalid event time."
            });
        }

        const { data, error } = await supabase
            .from("events")
            .insert([{
                title: title.trim(),
                description: description.trim(),
                category,
                event_date,
                event_time,
                location: location.trim(),
                organizer_id: req.user.id
            }])
            .select()
            .single();

        if (error) {
            throw error;
        }
        return res.status(201).json({
            message: "Event created successfully.",
            event: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAllEvents,
    getMyEvents,
    createEvent
};
