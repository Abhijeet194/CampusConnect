
const supabase = require("../config/supabase");

// Create a rental request
const createRentalRequest = async (req, res) => {
    try {
        const { listing_id, start_date, end_date, message } = req.body;

        const renter_id = req.user.id;
        // Only students can request rentals
        if (req.user.role !== "student") {
        return res.status(403).json({
        message: "Only students can request rentals."
        });
        }

        // Validate required fields
        if (!listing_id || !start_date || !end_date) {
            return res.status(400).json({
                message: "Listing ID, start date and end date are required."
            });
        }

        // Validate rental dates
        // Validate date format and actual calendar dates
const isValidDate = (value) => {
    if (typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
};

if (!isValidDate(start_date) || !isValidDate(end_date)) {
    return res.status(400).json({
        message: "Please provide valid dates in YYYY-MM-DD format."
    });
}

// Get today's date in India
const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
}).formatToParts(new Date());

const today = `${parts.find(p => p.type === "year").value}-${parts.find(p => p.type === "month").value}-${parts.find(p => p.type === "day").value}`;

if (start_date < today) {
    return res.status(400).json({
        message: "Rental start date cannot be in the past."
    });
}

if (end_date < start_date) {
    return res.status(400).json({
        message: "End date cannot be before start date."
    });
}

        // Fetch listing
        const { data: listing, error: listingError } = await supabase
            .from("marketplace_listings")
            .select("id, seller_id, listing_type, status")
            .eq("id", listing_id)
            .maybeSingle();

        if (listingError) {
            return res.status(500).json({
                message: listingError.message
            });
        }

        if (!listing || listing.status !== "Available") {
            return res.status(404).json({
                message: "Listing not found or unavailable."
            });
        }

        // Only rental listings can receive rental requests
        if (listing.listing_type !== "Rent") {
            return res.status(400).json({
                message: "This listing is not available for rent."
            });
        }

        // Prevent requesting your own listing
        if (listing.seller_id === renter_id) {
            return res.status(403).json({
                message: "You cannot request your own listing."
            });
        }

        // Prevent duplicate pending requests
        const { data: existingRequest, error: requestError } = await supabase
            .from("rental_requests")
            .select("id")
            .eq("listing_id", listing_id)
            .eq("renter_id", renter_id)
            .eq("status", "Pending")
            .maybeSingle();

        if (requestError) {
            return res.status(500).json({
                message: requestError.message
            });
        }

        if (existingRequest) {
            return res.status(409).json({
                message: "You already have a pending request for this listing."
            });
        }

        // Create rental request
        const { data, error } = await supabase
            .from("rental_requests")
            .insert([{
                listing_id,
                renter_id,
                start_date,
                end_date,
                message: message || null
            }])
            .select()
            .single();

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        return res.status(201).json({
            message: "Rental request submitted successfully.",
            request: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

const getMyRentalRequests = async (req, res) => {
    try {
        const renter_id = req.user.id;

        const { data, error } = await supabase
            .from("rental_requests")
            .select(`
    *,
    marketplace_listings (
        title,
        listing_type,
        price,
        rental_unit,
        image_url,
        seller_id,
        users!marketplace_listings_seller_id_fkey (
            full_name,
            mobile_number
        )
    )
`)
            .eq("renter_id", renter_id)
            .eq("is_archived", false)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        return res.status(200).json({
            requests: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Move a returned rental request to history
const archiveRentalRequest = async (req, res) => {
    try {
        const renter_id = req.user.id;
        const { id } = req.params;

        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can archive rental requests."
            });
        }

        const { data, error } = await supabase
            .from("rental_requests")
            .update({ is_archived: true })
            .eq("id", id)
            .eq("renter_id", renter_id)
            .in("status", ["Returned", "Rejected"])
            .eq("is_archived", false)
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Returned rental request not found."
            });
        }

        return res.status(200).json({
            message: "Rental request moved to history.",
            request: data
        });

    } catch (error) {
        console.error("Archive rental request error:", error);

        return res.status(500).json({
            message: "Failed to move rental request to history."
        });
    }
};

// Get archived returned rental requests for the logged-in student
const getArchivedRentalRequests = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can view rental request history."
            });
        }

        const { data, error } = await supabase
            .from("rental_requests")
            .select(`
                *,
                marketplace_listings (
                    title,
                    listing_type,
                    price,
                    rental_unit,
                    image_url,
                    seller_id,
                    users!marketplace_listings_seller_id_fkey (
                        full_name,
                        mobile_number
                    )
                )
            `)
            .eq("renter_id", req.user.id)
            .in("status", ["Returned", "Rejected"])
            .eq("is_archived", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return res.status(200).json({
            requests: data
        });

    } catch (error) {
        console.error("Get archived rental requests error:", error);

        return res.status(500).json({
            message: "Failed to fetch rental request history."
        });
    }
};


const getIncomingRentalRequests = async (req, res) => {
    try {
        const seller_id = req.user.id;
        // Only students can view incoming rental requests
if (req.user.role !== "student") {
    return res.status(403).json({
        message: "Only students can view incoming rental requests."
    });
}

        const { data, error } = await supabase
            .from("rental_requests")
            .select(`
                *,
                marketplace_listings!inner (
                    title,
                    price,
                    rental_unit,
                    seller_id,
                    image_url
                ),
                users!rental_requests_renter_id_fkey (
    full_name,
    email,
    mobile_number
)
            `)
            .eq("marketplace_listings.seller_id", seller_id)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        return res.status(200).json({
            requests: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


const updateRentalRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const seller_id = req.user.id;
        // Only students can approve or reject rental requests
if (req.user.role !== "student") {
    return res.status(403).json({
        message: "Only students can manage rental requests."
    });
}

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected."
            });
        }

        // Find the rental request and its listing owner
        const { data: request, error: fetchError } = await supabase
            .from("rental_requests")
            .select(`
    id,
    status,
    marketplace_listings!inner (
        id,
        seller_id,
        status
    )
`)
            .eq("id", id)
            .maybeSingle();

        if (fetchError) {
            return res.status(500).json({
                message: fetchError.message
            });
        }

        if (!request) {
            return res.status(404).json({
                message: "Rental request not found."
            });
        }

        // Only the listing owner can respond
        if (request.marketplace_listings.seller_id !== seller_id) {
            return res.status(403).json({
                message: "You are not authorized to manage this request."
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                message: "Only pending requests can be updated."
            });
        }

        // Update request status
        const { data, error } = await supabase
            .from("rental_requests")
            .update({ status })
            .eq("id", id)
            .eq("status", "Pending")
            .select()
            .single();

        if (error) {
            // PostgreSQL exclusion constraint: overlapping approved rentals
            if (error.code === "23P01") {
                return res.status(409).json({
                    message: "This item already has an approved rental during the requested dates."
                });
            }

            return res.status(500).json({
                message: error.message
            });
        }
        // Mark listing as Rented after successful approval
if (status === "Approved") {
    const { data: updatedListing, error: listingError } = await supabase
        .from("marketplace_listings")
        .update({ status: "Rented" })
        .eq("id", request.marketplace_listings.id)
        .eq("seller_id", seller_id)
        .eq("status", "Available")
        .select("id")
        .maybeSingle();

    if (listingError) throw listingError;

    if (!updatedListing) {
        return res.status(409).json({
            message: "Listing is no longer available for rent."
        });
    }
}

        return res.status(200).json({
            message: `Rental request ${status.toLowerCase()} successfully.`,
            request: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


const markRentalAsReturned = async (req, res) => {
    try {
        const { id } = req.params;
        const seller_id = req.user.id;
        // Only students can mark rentals as returned
if (req.user.role !== "student") {
    return res.status(403).json({
        message: "Only students can manage rental returns."
    });
}

        // Fetch rental request and verify listing owner
        const { data: request, error: fetchError } = await supabase
            .from("rental_requests")
            .select(`
    id,
    status,
    marketplace_listings!inner (
        id,
        seller_id,
        status
    )
`)
            .eq("id", id)
            .maybeSingle();

        if (fetchError) {
            return res.status(500).json({
                message: fetchError.message
            });
        }

        if (!request) {
            return res.status(404).json({
                message: "Rental request not found."
            });
        }

        if (request.marketplace_listings.seller_id !== seller_id) {
            return res.status(403).json({
                message: "You are not authorized to update this rental."
            });
        }

        if (request.status !== "Approved") {
            return res.status(400).json({
                message: "Only approved rentals can be marked as returned."
            });
        }

        const { data, error } = await supabase
            .from("rental_requests")
            .update({ status: "Returned" })
            .eq("id", id)
            .eq("status", "Approved")
            .select()
            .single();

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }
        // Make listing available again after return
const { data: updatedListing, error: listingError } = await supabase
    .from("marketplace_listings")
    .update({ status: "Available" })
    .eq("id", request.marketplace_listings.id)
    .eq("seller_id", seller_id)
    .eq("status", "Rented")
    .select("id")
    .maybeSingle();

if (listingError) throw listingError;

if (!updatedListing) {
    return res.status(409).json({
        message: "Rental was marked returned, but the listing could not be made available."
    });
}

        return res.status(200).json({
            message: "Rental marked as returned successfully.",
            request: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


const cancelRentalRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const renter_id = req.user.id;

        const { data, error } = await supabase
            .from("rental_requests")
            .update({ status: "Cancelled" })
            .eq("id", id)
            .eq("renter_id", renter_id)
            .eq("status", "Pending")
            .select()
            .maybeSingle();

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        if (!data) {
            return res.status(404).json({
                message: "Pending rental request not found or you are not authorized."
            });
        }

        return res.status(200).json({
            message: "Rental request cancelled successfully.",
            request: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


const getRentalHistory = async (req, res) => {
    try {
        const user_id = req.user.id;

        const { data, error } = await supabase
            .from("rental_requests")
            .select(`
                *,
                marketplace_listings (
                    title,
                    price,
                    rental_unit,
                    image_url
                )
            `)
            .eq("renter_id", user_id)
            .in("status", ["Returned", "Rejected", "Cancelled"])
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        return res.status(200).json({
            history: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


const getMyRentalListingHistory = async (req, res) => {
    try {
        const seller_id = req.user.id;
        // Only students can view owner rental history
if (req.user.role !== "student") {
    return res.status(403).json({
        message: "Only students can view owner rental history."
    });
}

        const { data, error } = await supabase
            .from("rental_requests")
            .select(`
                *,
                marketplace_listings!inner (
                    title,
                    price,
                    rental_unit,
                    seller_id
                ),
                users!rental_requests_renter_id_fkey (
                    full_name
                )
            `)
            .eq("marketplace_listings.seller_id", seller_id)
            .in("status", ["Returned", "Rejected", "Cancelled"])
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        return res.status(200).json({
            history: data
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createRentalRequest,
    getMyRentalRequests,
    getIncomingRentalRequests,
    updateRentalRequestStatus,
    markRentalAsReturned,
    cancelRentalRequest,
    getRentalHistory,
    getMyRentalListingHistory,
    archiveRentalRequest,
    getArchivedRentalRequests
};
