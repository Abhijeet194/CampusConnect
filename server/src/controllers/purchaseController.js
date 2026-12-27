
const supabase = require("../config/supabase");

// Create a purchase request (students only)
const createPurchaseRequest = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can request to purchase items."
            });
        }

        const { listing_id, message } = req.body || {};

        if (!listing_id) {
            return res.status(400).json({
                message: "Listing ID is required."
            });
        }

        // Check whether the listing exists and is available
        const { data: listing, error: listingError } = await supabase
            .from("marketplace_listings")
            .select("id, seller_id, listing_type, status, title")
            .eq("id", listing_id)
            .maybeSingle();

        if (listingError) throw listingError;

        if (!listing || listing.status !== "Available") {
            return res.status(404).json({
                message: "Listing not found or unavailable."
            });
        }

        if (listing.listing_type !== "Sale") {
            return res.status(400).json({
                message: "Purchase requests are only allowed for Sale listings."
            });
        }

        if (listing.seller_id === req.user.id) {
            return res.status(400).json({
                message: "You cannot purchase your own listing."
            });
        }

        // Prevent duplicate pending requests
        const { data: existingRequest, error: existingError } = await supabase
            .from("purchase_requests")
            .select("id")
            .eq("listing_id", listing_id)
            .eq("buyer_id", req.user.id)
            .eq("status", "Pending")
            .maybeSingle();

        if (existingError) throw existingError;

        if (existingRequest) {
            return res.status(409).json({
                message: "You already have a pending request for this item."
            });
        }

        // Create purchase request
        const { data, error } = await supabase
            .from("purchase_requests")
            .insert([{
                listing_id,
                buyer_id: req.user.id,
                seller_id: listing.seller_id,
                message: message?.trim() || null
            }])
            .select()
            .single();

        if (error) throw error;

        return res.status(201).json({
            message: "Purchase request submitted successfully.",
            request: data
        });

    } catch (error) {
        console.error("Create purchase request error:", error);

        return res.status(500).json({
            message: "Failed to submit purchase request."
        });
    }
};

// Get purchase requests made by logged-in student
const getMyPurchaseRequests = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can access purchase requests."
            });
        }

        const { data, error } = await supabase
            .from("purchase_requests")
            .select(`
    *,
    marketplace_listings(title, price, image_url, listing_type),
    users!purchase_requests_seller_id_fkey(
        id,
        full_name,
        mobile_number
    )
`)
            .eq("buyer_id", req.user.id)
            .eq("is_archived", false)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const requestsWithListingDetails = (data || []).map((request) => ({
            ...request,
            marketplace_listings: request.marketplace_listings || (
                request.listing_title_snapshot
                    ? {
                title: request.listing_title_snapshot,
                price: request.listing_price_snapshot,
                listing_type: request.listing_type_snapshot
                    }
                    : null
            )
        }));

        return res.status(200).json({
            requests: requestsWithListingDetails
        });

    } catch (error) {
        console.error("Get my purchase requests error:", error);

        return res.status(500).json({
            message: "Failed to fetch your purchase requests."
        });
    }
};

// Get archived purchase requests (history)
const getPurchaseRequestHistory = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can access purchase history."
            });
        }

        const { data, error } = await supabase
            .from("purchase_requests")
            .select(`
                *,
                marketplace_listings(title, price, image_url, listing_type),
                users!purchase_requests_seller_id_fkey(
                    id,
                    full_name,
                    mobile_number
                )
            `)
            .eq("buyer_id", req.user.id)
            .eq("is_archived", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const requestsWithListingDetails = (data || []).map((request) => ({
            ...request,
            marketplace_listings: request.marketplace_listings || (
                request.listing_title_snapshot
                    ? {
                title: request.listing_title_snapshot,
                price: request.listing_price_snapshot,
                listing_type: request.listing_type_snapshot
                    }
                    : null
            )
        }));

        return res.status(200).json({
            requests: requestsWithListingDetails
        });

    } catch (error) {
        console.error("Get purchase history error:", error);

        return res.status(500).json({
            message: "Failed to fetch purchase history."
        });
    }
};

// Get purchase requests received by logged-in seller
const getIncomingPurchaseRequests = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can access incoming purchase requests."
            });
        }

        const { data, error } = await supabase
            .from("purchase_requests")
            .select(`
    *,
    marketplace_listings(title, price, image_url, listing_type),
    users!purchase_requests_buyer_id_fkey(
    id,
    full_name,
    email,
    mobile_number
)
`)
            .eq("seller_id", req.user.id)
            .not("listing_id", "is", null)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return res.status(200).json({
            requests: data
        });

    } catch (error) {
        console.error("Get incoming purchase requests error:", error);

        return res.status(500).json({
            message: "Failed to fetch incoming purchase requests."
        });
    }
};

// Approve or reject a purchase request (seller only)
const updatePurchaseRequestStatus = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can manage purchase requests."
            });
        }

        const { status } = req.body || {};
        const { id } = req.params;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected."
            });
        }

        // Find the purchase request
        const { data: request, error: requestError } = await supabase
            .from("purchase_requests")
            .select("*")
            .eq("id", id)
            .eq("seller_id", req.user.id)
            .maybeSingle();

        if (requestError) throw requestError;

        if (!request) {
            return res.status(404).json({
                message: "Purchase request not found."
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                message: "This purchase request has already been processed."
            });
        }

        // If approved, mark the listing as Sold
        if (status === "Approved") {
            const { data: listing, error: listingError } = await supabase
                .from("marketplace_listings")
                .update({ status: "Sold" })
                .eq("id", request.listing_id)
                .eq("seller_id", req.user.id)
                .eq("status", "Available")
                .select("id")
                .maybeSingle();

            if (listingError) throw listingError;

            if (!listing) {
                return res.status(409).json({
                    message: "This listing is no longer available."
                });
            }
        }

        // Update purchase request status
        const { data, error } = await supabase
            .from("purchase_requests")
            .update({ status })
            .eq("id", id)
            .eq("seller_id", req.user.id)
            .eq("status", "Pending")
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(409).json({
                message: "Purchase request could not be updated."
            });
        }

        // Reject other pending requests for the same sold listing
        if (status === "Approved") {
            const { error: rejectError } = await supabase
                .from("purchase_requests")
                .update({ status: "Rejected" })
                .eq("listing_id", request.listing_id)
                .eq("status", "Pending");

            if (rejectError) {
                console.error("Other purchase requests could not be rejected:", rejectError);
            }
        }

        return res.status(200).json({
            message: `Purchase request ${status.toLowerCase()} successfully.`,
            request: data
        });

    } catch (error) {
        console.error("Update purchase request status error:", error);

        return res.status(500).json({
            message: "Failed to update purchase request."
        });
    }
};


// Cancel a pending purchase request (buyer only)
const cancelPurchaseRequest = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can cancel purchase requests."
            });
        }

        const { id } = req.params;

        const { data, error } = await supabase
            .from("purchase_requests")
            .update({ status: "Cancelled" })
            .eq("id", id)
            .eq("buyer_id", req.user.id)
            .eq("status", "Pending")
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Pending purchase request not found."
            });
        }

        return res.status(200).json({
            message: "Purchase request cancelled successfully.",
            request: data
        });

    } catch (error) {
        console.error("Cancel purchase request error:", error);

        return res.status(500).json({
            message: "Failed to cancel purchase request."
        });
    }
};

// Move an approved purchase request to history
const archivePurchaseRequest = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can archive purchase requests."
            });
        }

        const { id } = req.params;

        const { data, error } = await supabase
            .from("purchase_requests")
            .update({ is_archived: true })
            .eq("id", id)
            .eq("buyer_id", req.user.id)
            .in("status", ["Approved", "Rejected"])
            .eq("is_archived", false)
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Approved purchase request not found."
            });
        }

        return res.status(200).json({
            message: "Purchase request moved to history.",
            request: data
        });

    } catch (error) {
        console.error("Archive purchase request error:", error);

        return res.status(500).json({
            message: "Failed to move purchase request to history."
        });
    }
};


module.exports = {
    createPurchaseRequest,
    getMyPurchaseRequests,
    getIncomingPurchaseRequests,
    updatePurchaseRequestStatus,
    cancelPurchaseRequest,
    archivePurchaseRequest,
    getPurchaseRequestHistory
};
