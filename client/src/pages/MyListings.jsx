import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/marketplace.css";

function MyListings() {
    const navigate = useNavigate();

    const [myListings, setMyListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMyListings = async () => {
            try {
                const token = sessionStorage.getItem("token");

                const response = await fetch(
                    "http://localhost:5000/api/marketplace/my",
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
    }, []);

    const handleRemoveListing = async (listingId) => {
    if (!window.confirm("Are you sure you want to remove this listing?")) {
        return;
    }

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `http://localhost:5000/api/marketplace/${listingId}`,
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
            prev.filter((listing) => listing.id !== listingId)
        );

        alert(data.message || "Listing removed successfully.");

    } catch (err) {
        alert(err.message);
    }
};

    return (
        <div className="marketplace-container">
            <button onClick={() => navigate("/marketplace")}>
                ← Back to Marketplace
            </button>

            <h1>My Listings</h1>
            <p>Manage the items you have posted on CampusConnect.</p>

            {loading && <p>Loading your listings...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && myListings.length === 0 && (
                <p>You haven't posted any listings yet.</p>
            )}

            <div className="marketplace-grid">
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
                            <h2>₹{listing.price}</h2>
                            <p>Category: {listing.category}</p>
                            <p>Status: {listing.status}</p>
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
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MyListings;