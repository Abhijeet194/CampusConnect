import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/marketplace.css";

function MyListings() {
    const API_URL = import.meta.env.VITE_API_URL;
    const navigate = useNavigate();

    const [myListings, setMyListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [purchaseRequestCount, setPurchaseRequestCount] = useState(0);
    const [rentalRequestCount, setRentalRequestCount] = useState(0);

    useEffect(() => {
        const fetchMyListings = async () => {
            try {
                const token = sessionStorage.getItem("token");

                const response = await fetch(
                    `${API_URL}/api/marketplace/my`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch listings.");
                }

                setMyListings(data.listings || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMyListings();
    }, [API_URL]);

    useEffect(() => {
    const fetchRequestCounts = async () => {
        try {
            const token = sessionStorage.getItem("token");

            const [purchaseResponse, rentalResponse] = await Promise.all([
                fetch(`${API_URL}/api/purchases/incoming`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/api/rentals/incoming`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            const purchaseData = await purchaseResponse.json();
            const rentalData = await rentalResponse.json();

            if (!purchaseResponse.ok || !rentalResponse.ok) {
                throw new Error("Failed to fetch request counts.");
            }

            setPurchaseRequestCount(
                (purchaseData.requests || []).filter(
                    (request) => request.status === "Pending"
                ).length
            );

            setRentalRequestCount(
                (rentalData.requests || []).filter(
                    (request) => request.status === "Pending"
                ).length
            );

        } catch (error) {
            console.error("Failed to fetch request counts:", error);
        }
    };

    fetchRequestCounts();
}, [API_URL]);

    const handleRemoveListing = async (listingId) => {
    if (!window.confirm("Are you sure you want to remove this listing?")) {
        return;
    }

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `${API_URL}/api/marketplace/${listingId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to remove listing.");
        }

        setMyListings((prev) =>
    prev.map((listing) =>
        listing.id === listingId
            ? { ...listing, status: "Removed" }
            : listing
    )
);

        alert(data.message || "Listing removed successfully.");

    } catch (err) {
        alert(err.message);
    }
};

const handleResellListing = async (listingId) => {
    const confirmed = window.confirm(
        "Are you sure you want to make this listing available again?"
    );

    if (!confirmed) return;

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `${API_URL}/api/marketplace/${listingId}/resell`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to resell listing.");
        }

        setMyListings((previousListings) =>
            previousListings.map((listing) =>
                listing.id === listingId
                    ? { ...listing, status: "Available" }
                    : listing
            )
        );

        alert("Listing is available again!");

    } catch (error) {
        alert(error.message);
    }
};

const handlePermanentDelete = async (listingId) => {
    const confirmed = window.confirm(
        "Are you sure you want to permanently delete this listing? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `${API_URL}/api/marketplace/${listingId}/permanent`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete listing.");
        }

        setMyListings((previousListings) =>
            previousListings.filter(
                (listing) => listing.id !== listingId
            )
        );

        alert("Listing permanently deleted!");

    } catch (error) {
        alert(error.message);
    }
};

    return (
        <div className="marketplace-container">
            <button className="mylisting-backbtn" onClick={() => navigate("/marketplace")}>
                ← Back to Marketplace
            </button>

            <div className="my-listings-header">
    <h1 className="my-listings-title">My Listings</h1>
    <p>Manage the items you have posted on CampusConnect.</p>
</div>

<div className="request-notification-actions">
<button
    className="approve-btn request-notification-btn"
    onClick={() => navigate("/incoming-purchase-requests")}
>
    Incoming Purchase Requests
    {purchaseRequestCount > 0 && (
        <span className="notification-badge">
            {purchaseRequestCount}
        </span>
    )}
</button>

<button
    className="approve-btn request-notification-btn"
    onClick={() => navigate("/incoming-rental-requests")}
>
    Incoming Rental Requests
    {rentalRequestCount > 0 && (
        <span className="notification-badge">
            {rentalRequestCount}
        </span>
    )}
</button>
</div>

            {loading && <p>Loading your listings...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && myListings.length === 0 && (
                <p>You haven't posted any listings yet.</p>
            )}

            <div className="marketplace-grid my-listings-grid">
                {myListings.map((listing) => (
                    <div className="listing-card" key={listing.id}>
                        {listing.image_url && (
                            <img
                                src={listing.image_url}
                                alt={listing.title}
                                className="listing-image"
                            />
                        )}

                        <div className="listing-details">
                            <h3>{listing.title}</h3>
                            <p>Type: {listing.listing_type}</p>
                            <h2>
    ₹{listing.price}
    {listing.listing_type === "Rent" && listing.rental_unit && (
        <span> / {listing.rental_unit}</span>
    )}
</h2>
                            <p>Category: {listing.category}</p>
                        <p>
        Status:{" "}
        <span className={`listing-status-badge ${listing.status.toLowerCase()}`}>
            {listing.status}
        </span>
</p>
                            <p>
                                Posted: {new Date(
                                    listing.created_at
                                ).toLocaleDateString()}
                            </p>
                            {listing.status === "Available" && (
    <button
        className="reject-btn"
        onClick={() => handleRemoveListing(listing.id)}
    >
        Remove Listing
    </button>
)}

{listing.status === "Removed" && (
    <>
    <div className="listing-action-buttons">
        <button
            className="approve-btn"
            onClick={() => handleResellListing(listing.id)}
        >
            Resell
        </button>

        <button
            className="reject-btn"
            onClick={() => handlePermanentDelete(listing.id)}
        >
            Delete permanently
        </button>
        </div>
    </>
)}
{listing.listing_type === "Sale" && listing.status === "Sold" && (
    <button
        className="reject-btn"
        onClick={() => handlePermanentDelete(listing.id)}
    >
        Delete permanently
    </button>
)}

                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MyListings;