const supabase = require("../config/supabase");

// Create a marketplace listing (students only)
const createListing = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can create marketplace listings."
            });
        }

        const {
            title,
            description,
            listing_type,
            category,
            item_condition,
            price,
            rental_unit,
            image_url
        } = req.body || {};

        if (
            !title?.trim() ||
            !description?.trim() ||
            !listing_type ||
            !category ||
            !item_condition ||
            price === undefined ||
            price === null
        ) {
            return res.status(400).json({
                message: "All required fields must be provided."
            });
        }

        if (!["Sale", "Rent"].includes(listing_type)) {
            return res.status(400).json({
                message: "Listing type must be Sale or Rent."
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                message: "Enter a valid price."
            });
        }

        if (
            listing_type === "Rent" &&
            !["Day", "Week", "Month"].includes(rental_unit)
        ) {
            return res.status(400).json({
                message: "Select a valid rental unit."
            });
        }

        if (listing_type === "Sale" && rental_unit) {
            return res.status(400).json({
                message: "Rental unit is only applicable to rental listings."
            });
        }

        const { data, error } = await supabase
            .from("marketplace_listings")
            .insert([{
                seller_id: req.user.id,
                title: title.trim(),
                description: description.trim(),
                listing_type,
                category: category.trim(),
                item_condition,
                price: Number(price),
                rental_unit: listing_type === "Rent" ? rental_unit : null,
                image_url: image_url || null
            }])
            .select()
            .single();

        if (error) throw error;

        return res.status(201).json({
            message: "Marketplace listing created successfully.",
            listing: data
        });

    } catch (error) {
        console.error("Create listing error:", error);

        return res.status(500).json({
            message: "Failed to create marketplace listing."
        });
    }
};

// Get all available marketplace listings
const getAllListings = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("marketplace_listings")
            .select(`
                *,
                users(full_name)
            `)
            .eq("status", "Available")
            .order("created_at", { ascending: false });

        if (error) throw error;

        return res.status(200).json({
            listings: data
        });

    } catch (error) {
        console.error("Get listings error:", error);

        return res.status(500).json({
            message: "Failed to fetch marketplace listings."
        });
    }
};



// Get listings created by logged-in student
const getMyListings = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can access their marketplace listings."
            });
        }

        const { data, error } = await supabase
            .from("marketplace_listings")
            .select("*")
            .eq("seller_id", req.user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return res.status(200).json({
            listings: data
        });

    } catch (error) {
        console.error("Get my listings error:", error);

        return res.status(500).json({
            message: "Failed to fetch your listings."
        });
    }
};

// Get one listing by ID
const getListingById = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("marketplace_listings")
            .select(`
                *,
                users(full_name)
            `)
            .eq("id", req.params.id)
            .eq("status", "Available")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Listing not found or unavailable."
            });
        }

        return res.status(200).json({
            listing: data
        });

    } catch (error) {
        console.error("Get listing error:", error);

        return res.status(500).json({
            message: "Failed to fetch listing."
        });
    }
};


// Update a listing (owner only)
const updateListing = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can update listings."
            });
        }

        const {
            title,
            description,
            category,
            item_condition,
            price,
            rental_unit,
            image_url
        } = req.body || {};

        const updates = {};

        if (title !== undefined) {
    if (typeof title !== "string" || !title.trim() || title.trim().length > 150) {
        return res.status(400).json({
            message: "Title must be a valid string between 1 and 150 characters."
        });
    }
    updates.title = title.trim();
}

        if (description !== undefined) {
    if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
            message: "Description cannot be empty."
        });
    }
    updates.description = description.trim();
}

        if (category !== undefined) {
    if (typeof category !== "string" || !category.trim() || category.trim().length > 50) {
        return res.status(400).json({
            message: "Please provide a valid category."
        });
    }
    updates.category = category.trim();
}

if (item_condition !== undefined) {
    const validConditions = ["New", "Like New", "Good", "Fair"];

    if (!validConditions.includes(item_condition)) {
        return res.status(400).json({
            message: "Please provide a valid item condition."
        });
    }
    updates.item_condition = item_condition;
}

        if (price !== undefined) {
            if (!Number.isFinite(Number(price)) || Number(price) < 0) {
                return res.status(400).json({
                    message: "Enter a valid price."
                });
            }
            updates.price = Number(price);
        }

        if (rental_unit !== undefined) {
    const validUnits = ["Day", "Week", "Month"];

    if (!validUnits.includes(rental_unit)) {
        return res.status(400).json({
            message: "Rental unit must be Day, Week, or Month."
        });
    }

    updates.rental_unit = rental_unit;
}

        if (image_url !== undefined) {
    if (
        image_url !== null &&
        (typeof image_url !== "string" || !/^https?:\/\/.+/.test(image_url))
    ) {
        return res.status(400).json({
            message: "Please provide a valid image URL."
        });
    }

    updates.image_url = image_url;
}

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No fields provided to update."
            });
        }
        // Fetch existing listing type and verify ownership
const { data: existingListing, error: fetchError } = await supabase
    .from("marketplace_listings")
    .select("listing_type")
    .eq("id", req.params.id)
    .eq("seller_id", req.user.id)
    .eq("status", "Available")
    .maybeSingle();

if (fetchError) throw fetchError;

if (!existingListing) {
    return res.status(404).json({
        message: "Listing not found, unavailable, or not owned by you."
    });
}

// Sale listings cannot have a rental unit
if (existingListing.listing_type === "Sale" && rental_unit !== undefined) {
    return res.status(400).json({
        message: "Sale listings cannot have a rental unit."
    });
}

        const { data, error } = await supabase
            .from("marketplace_listings")
            .update(updates)
            .eq("id", req.params.id)
            .eq("seller_id", req.user.id)
            .eq("status", "Available")
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Listing not found, unavailable, or not owned by you."
            });
        }

        return res.status(200).json({
            message: "Listing updated successfully.",
            listing: data
        });

    } catch (error) {
        console.error("Update listing error:", error);

        return res.status(500).json({
            message: "Failed to update listing."
        });
    }
};

// Resell a removed listing (owner only)
const resellListing = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can resell listings."
            });
        }

        const { data, error } = await supabase
            .from("marketplace_listings")
            .update({ status: "Available" })
            .eq("id", req.params.id)
            .eq("seller_id", req.user.id)
            .eq("status", "Removed")
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Removed listing not found or not owned by you."
            });
        }

        return res.status(200).json({
            message: "Listing is available again.",
            listing: data
        });

    } catch (error) {
        console.error("Resell listing error:", error);

        return res.status(500).json({
            message: "Failed to resell listing."
        });
    }
};

// Remove a listing (owner only)
const deleteListing = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can remove listings."
            });
        }
        // Check for active approved rentals
const { data: activeRental, error: rentalError } = await supabase
    .from("rental_requests")
    .select("id")
    .eq("listing_id", req.params.id)
    .eq("status", "Approved")
    .limit(1)
    .maybeSingle();

if (rentalError) throw rentalError;

if (activeRental) {
    return res.status(400).json({
        message: "Cannot remove a listing while an approved rental is active."
    });
}

        const { data, error } = await supabase
            .from("marketplace_listings")
            .update({ status: "Removed" })
            .eq("id", req.params.id)
            .eq("seller_id", req.user.id)
            .eq("status", "Available")
            .select("id")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Listing not found, unavailable, or not owned by you."
            });
        }

        return res.status(200).json({
            message: "Listing removed successfully."
        });

    } catch (error) {
        console.error("Delete listing error:", error);

        return res.status(500).json({
            message: "Failed to remove listing."
        });
    }
};


// Permanently delete an eligible listing (owner only)
const permanentlyDeleteListing = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can permanently delete listings."
            });
        }

        // Verify listing ownership
        const { data: listing, error: listingError } = await supabase
            .from("marketplace_listings")
            .select("id, listing_type, status, image_url")
            .eq("id", req.params.id)
            .eq("seller_id", req.user.id)
            .maybeSingle();

        if (listingError) throw listingError;

        if (!listing) {
            return res.status(404).json({
                message: "Listing not found or not owned by you."
            });
        }

        const isRemoved = listing.status === "Removed";
        const isSoldSale =
            listing.listing_type === "Sale" &&
            listing.status === "Sold";

        // Allow only Removed listings or Sold Sale listings
        if (!isRemoved && !isSoldSale) {
            return res.status(400).json({
                message: "Only Removed listings or Sold Sale listings can be permanently deleted."
            });
        }

        // Check purchase history
        const { data: purchaseHistory, error: purchaseError } = await supabase
            .from("purchase_requests")
            .select("id, status")
            .eq("listing_id", req.params.id);

        if (purchaseError) throw purchaseError;

        if (isSoldSale) {
            // Do not delete while a purchase request is still pending
            const hasPendingPurchase = purchaseHistory.some(
                (request) => request.status === "Pending"
            );

            if (hasPendingPurchase) {
                return res.status(400).json({
                    message: "Cannot delete this listing while a pending purchase request exists."
                });
            }

            // Preserve purchase history by detaching it from the listing
            if (purchaseHistory.length > 0) {
                const { error: detachPurchaseError } = await supabase
                    .from("purchase_requests")
                    .update({ listing_id: null })
                    .eq("listing_id", req.params.id);

                if (detachPurchaseError) throw detachPurchaseError;
            }
        } else if (purchaseHistory.length > 0) {
            return res.status(400).json({
                message: "Cannot permanently delete this listing because purchase history exists."
            });
        }

        // Check rental history
        const { data: rentalHistory, error: rentalError } = await supabase
            .from("rental_requests")
            .select("id, status")
            .eq("listing_id", req.params.id);

        if (rentalError) throw rentalError;

        if (rentalHistory.length > 0) {
            if (listing.listing_type !== "Rent") {
                return res.status(400).json({
                    message: "Cannot permanently delete this listing because rental history exists."
                });
            }

            const hasActiveRequest = rentalHistory.some(
                (request) => ["Pending", "Approved"].includes(request.status)
            );

            if (hasActiveRequest) {
                return res.status(400).json({
                    message: "Cannot delete this listing because an active rental request exists."
                });
            }

            // Preserve historical rental records
            const { error: detachRentalError } = await supabase
                .from("rental_requests")
                .update({ listing_id: null })
                .eq("listing_id", req.params.id)
                .in("status", ["Cancelled", "Rejected", "Returned"]);

            if (detachRentalError) throw detachRentalError;
        }

        // Permanently delete the listing
        const { data, error } = await supabase
            .from("marketplace_listings")
            .delete()
            .eq("id", req.params.id)
            .eq("seller_id", req.user.id)
            .eq("status", listing.status)
            .select("id")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                message: "Listing could not be deleted."
            });
        }

        // Delete marketplace image from Supabase Storage
if (listing.image_url) {
    const storagePath = listing.image_url.split(
        "/marketplace-images/"
    )[1];

    if (storagePath) {
        const { error: imageDeleteError } = await supabase.storage
            .from("marketplace-images")
            .remove([decodeURIComponent(storagePath)]);

        if (imageDeleteError) {
            console.error(
                "Failed to delete marketplace image:",
                imageDeleteError
            );
        }
    }
}

        return res.status(200).json({
            message: "Listing permanently deleted."
        });

    } catch (error) {
        console.error("Permanent delete listing error:", error);

        return res.status(500).json({
            message: "Failed to permanently delete listing."
        });
    }
};


module.exports = {
    createListing,
    getAllListings,
    getMyListings,
    getListingById,
    updateListing,
    deleteListing,
    resellListing,
    permanentlyDeleteListing
};
