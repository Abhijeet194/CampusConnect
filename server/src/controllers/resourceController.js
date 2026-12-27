
const supabase = require("../config/supabase");

const getResources = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("resources")
            .select("*")
            .eq("is_available", true)
            .order("name", { ascending: true });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        res.status(200).json({
            resources: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

const createBooking = async (req, res) => {
    try {
        const {
            resource_id,
            booking_date,
            start_time,
            end_time,
            purpose
        } = req.body || {};

        if (
            !resource_id ||
            typeof booking_date !== "string" ||
            typeof start_time !== "string" ||
            typeof end_time !== "string" ||
            typeof purpose !== "string" ||
            !purpose.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(booking_date)) {
            return res.status(400).json({
                message: "Invalid booking date format"
            });
        }

        // Validate actual calendar date
        const date = new Date(`${booking_date}T00:00:00.000Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== booking_date
        ) {
            return res.status(400).json({
                message: "Invalid booking date"
            });
        }

        // Prevent past bookings
        const today = new Date().toISOString().slice(0, 10);

        if (booking_date < today) {
            return res.status(400).json({
                message: "Past booking dates are not allowed"
            });
        }

        // Validate time format
        const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

        if (
            !timeRegex.test(start_time) ||
            !timeRegex.test(end_time)
        ) {
            return res.status(400).json({
                message: "Invalid time format"
            });
        }

        if (end_time <= start_time) {
            return res.status(400).json({
                message: "End time must be later than start time"
            });
        }

        const { data: resource, error: resourceError } =
            await supabase
                .from("resources")
                .select("id")
                .eq("id", resource_id)
                .eq("is_available", true)
                .maybeSingle();

        if (resourceError || !resource) {
            return res.status(404).json({
                message: "Resource not found or unavailable"
            });
        }

        // Check for overlapping bookings
        const {
            data: overlappingBookings,
            error: overlapError
        } = await supabase
            .from("resource_bookings")
            .select("id")
            .eq("resource_id", resource_id)
            .eq("booking_date", booking_date)
            .in("status", ["Pending", "Approved"])
            .lt("start_time", end_time)
            .gt("end_time", start_time);

        if (overlapError) {
            return res.status(500).json({
                message: "Unable to check booking availability"
            });
        }

        if (
            overlappingBookings &&
            overlappingBookings.length > 0
        ) {
            return res.status(409).json({
                message: "This resource is already booked for the selected time slot"
            });
        }

        const { data, error } = await supabase
            .from("resource_bookings")
            .insert([{
                user_id: req.user.id,
                resource_id,
                booking_date,
                start_time,
                end_time,
                purpose: purpose.trim(),
                priority: req.user.role === "faculty" ? "Priority" : "Normal"
            }])
            .select()
            .single();

        if (error) {
            // PostgreSQL exclusion constraint violation
            if (error.code === "23P01") {
                return res.status(409).json({
                    message: "This resource is already booked for the selected time slot"
                });
            }

            return res.status(500).json({
                message: error.message
            });
        }

        res.status(201).json({
            message: "Booking request submitted successfully",
            booking: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("resource_bookings")
            .select(`
                *,
                resources (
                    name,
                    resource_type,
                    location
                )
            `)
            .eq("user_id", req.user.id)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        res.status(200).json({
            bookings: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

const getAllBookings = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("resource_bookings")
            .select(`
                id,
                booking_date,
                start_time,
                end_time,
                purpose,
                status,
                priority,
                created_at,
                users (
                    full_name,
                    email,
                    role
                ),
                resources (
                    name,
                    resource_type,
                    location
                )
            `)
            .order("priority", { ascending: false })
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        res.status(200).json({
            bookings: data
        });

    } catch {
        res.status(500).json({
            message: "Server error"
        });
    }
};

const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body || {};
        const { id } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({
                message: "Invalid booking ID."
            });
        }

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid booking status."
            });
        }

        const { data, error } = await supabase
            .from("resource_bookings")
            .update({ status })
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (!data) {
            return res.status(404).json({
                message: "Booking not found."
            });
        }

        res.status(200).json({
            message: `Booking ${status.toLowerCase()} successfully.`,
            booking: data
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const createResource = async (req, res) => {
    try {
        const {
            name,
            resource_type,
            description,
            location,
            capacity
        } = req.body || {};

        if (
            !name?.trim() ||
            !resource_type?.trim() ||
            !description?.trim() ||
            !location?.trim() ||
            !Number.isInteger(Number(capacity)) ||
            Number(capacity) <= 0
        ) {
            return res.status(400).json({
                message: "Please provide valid details for all resource fields."
            });
        }

        const { data, error } = await supabase
            .from("resources")
            .insert([{
                name: name.trim(),
                resource_type: resource_type.trim(),
                description: description.trim(),
                location: location.trim(),
                capacity: Number(capacity),
                is_available: true
            }])
            .select()
            .single();

        if (error) {
            throw error;
        }

        res.status(201).json({
            message: "Resource added successfully.",
            resource: data
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteResource = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: bookings, error: bookingError } = await supabase
            .from("resource_bookings")
            .select("id")
            .eq("resource_id", id)
            .limit(1);

        if (bookingError) {
            throw bookingError;
        }

        if (bookings.length > 0) {
            return res.status(409).json({
                message: "This resource has booking records and cannot be deleted."
            });
        }

        const { data, error } = await supabase
            .from("resources")
            .delete()
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (!data) {
            return res.status(404).json({
                message: "Resource not found."
            });
        }

        res.status(200).json({
            message: "Resource deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getResources,
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBookingStatus,
    createResource,
    deleteResource
};
