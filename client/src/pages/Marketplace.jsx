import { useEffect, useState } from "react";
import "../styles/marketplace.css";
import Sidebar from "../components/Sidebar";

function Marketplace() {
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");

    const [activeTab, setActiveTab] = useState("All");
    const [search, setSearch] = useState("");

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
    title: "",
    description: "",
    listing_type: "Sale",
    category: "Electronics",
    item_condition: "Good",
    price: "",
    rental_unit: "Day"
});

const [selectedImage, setSelectedImage] = useState(null);
const [submitting, setSubmitting] = useState(false);
const [formError, setFormError] = useState("");

useEffect(() => {
    const fetchListings = async () => {
        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/marketplace",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load listings.");
            }

            setListings(data.listings || data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    fetchListings();
}, []);


const handleCreateListing = async (e) => {
    e.preventDefault();

    setFormError("");

    if (!formData.title.trim() || !formData.description.trim()) {
        setFormError("Please fill in all required fields.");
        return;
    }

    if (formData.price === "" || !Number.isFinite(Number(formData.price)) || Number(formData.price) < 0) {
        setFormError("Please enter a valid price.");
        return;
    }

    if (selectedImage && selectedImage.size > 5 * 1024 * 1024) {
        setFormError("Image size must not exceed 5 MB.");
        return;
    }

    setSubmitting(true);

    try {
        const token = sessionStorage.getItem("token");
        let imageUrl = null;

        // Upload image if selected
        if (selectedImage) {
            const imageFormData = new FormData();
            imageFormData.append("image", selectedImage);

            const uploadResponse = await fetch(
                "http://localhost:5000/api/marketplace/upload-image",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: imageFormData
                }
            );

            const uploadData = await uploadResponse.json();

            if (!uploadResponse.ok) {
                throw new Error(uploadData.message || "Image upload failed.");
            }

            imageUrl = uploadData.image_url;
        }

        // Create listing
        const listingPayload = {
            ...formData,
            price: Number(formData.price),
            rental_unit: formData.listing_type === "Rent"
                ? formData.rental_unit
                : null,
            image_url: imageUrl
        };

        const response = await fetch(
            "http://localhost:5000/api/marketplace",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(listingPayload)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to create listing.");
        }

        // Refresh listings
        const refreshResponse = await fetch(
            "http://localhost:5000/api/marketplace",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const refreshData = await refreshResponse.json();

        if (!refreshResponse.ok) {
            throw new Error("Listing created, but refreshing failed. Reload the page.");
        }

        setListings(refreshData.listings || []);

        // Reset form
        setFormData({
            title: "",
            description: "",
            listing_type: "Sale",
            category: "Electronics",
            item_condition: "Good",
            price: "",
            rental_unit: "Day"
        });

        setSelectedImage(null);
        setShowForm(false);

        alert("Listing published successfully!");

    } catch (err) {
        setFormError(err.message);
    } finally {
        setSubmitting(false);
    }
};


    return (
        
        <div className="marketplace-layout">

            <Sidebar />

            <main className="marketplace-main">

                <header className="marketplace-header">
                    <div>
                        <h1>Campus Marketplace</h1>
                        <p>Buy, sell, and rent items from fellow students.</p>
                    </div>

                    {user?.role === "student" && (
                        <button
                            className="add-listing-btn"
                            onClick={() => setShowForm(true)}
                        >
                            + Add Listing
                        </button>
                    )}
                </header>

                <section className="marketplace-toolbar">

                    <input
                        type="text"
                        placeholder="Search books, electronics, calculators..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="marketplace-tabs">
                        {["All", "Sale", "Rent"].map((tab) => (
                            <button
                                key={tab}
                                className={activeTab === tab ? "active" : ""}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                </section>

                <section className="marketplace-content">
    <div>
        <h2>Explore Listings</h2>
        <p>Find useful items available on your campus.</p>
    </div>

    {loading && <p>Loading listings...</p>}

    {error && <p className="marketplace-error">{error}</p>}

    {!loading && !error && (
        <div className="marketplace-grid">
            {listings
                .filter((listing) => {
                    const matchesTab =
                        activeTab === "All" ||
                        listing.listing_type === activeTab;

                    const searchText = search.toLowerCase();

                    const matchesSearch =
                        listing.title.toLowerCase().includes(searchText) ||
                        listing.description.toLowerCase().includes(searchText) ||
                        listing.category.toLowerCase().includes(searchText);

                    return matchesTab && matchesSearch;
                })
                .map((listing) => (
                    <div className="listing-card" key={listing.id}>
                        {listing.image_url ? (
                            <img
                                src={listing.image_url}
                                alt={listing.title}
                                className="listing-image"
                            />
                        ) : (
                            <div className="listing-image-placeholder">
                                No Image
                            </div>
                        )}

                        <div className="listing-details">
                            <span className="listing-category">
                                {listing.category}
                            </span>

                            <h3>{listing.title}</h3>

                            <p>{listing.description}</p>

                            <h2>
                                ₹{listing.price}
                                {listing.listing_type === "Rent" &&
                                    ` / ${listing.rental_unit}`}
                            </h2>

                            <div className="listing-footer">
                                <span>{listing.item_condition}</span>
                                <span>
                                    By {listing.users?.full_name || "Student"}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
        </div>
    )}

    {!loading && !error && listings.length === 0 && (
        <div className="marketplace-empty">
            <h3>No listings available</h3>
            <p>Be the first to add an item to the marketplace.</p>
        </div>
    )}
</section>

            </main>
            {showForm && (
    <div className="listing-modal-overlay">
        <div className="listing-modal">

            <div className="listing-modal-header">
                <h2>Add New Listing</h2>
                <button
                    type="button"
                    onClick={() => setShowForm(false)}
                >
                    ✕
                </button>
            </div>

            <p>Share an item with other students.</p>

            <form onSubmit={handleCreateListing}>
                <label>Item Title</label>
                <input
                    type="text"
                    placeholder="e.g. Scientific Calculator"
                    value={formData.title}
                    onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                    }
                    required
                />

                <label>Description</label>
                <textarea
                    placeholder="Describe your item..."
                    rows="3"
                    value={formData.description}
                    onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                    }
                    required
                />

                <label>Listing Type</label>
                <select 
                value={formData.listing_type}
                onChange={(e) =>
                    setFormData({ ...formData, listing_type: e.target.value })
                }
                >
                    <option value="Sale">For Sale</option>
                    <option value="Rent">For Rent</option>
                </select>

                <label>Category</label>
                <select
                value={formData.category}
                onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
                } 
                >
                    <option>Electronics</option>
                    <option>Books</option>
                    <option>Stationery</option>
                    <option>Furniture</option>
                    <option>Other</option>
                </select>

                <label>Item Condition</label>
                <select 
                value={formData.item_condition}
                onChange={(e) =>
                    setFormData({ ...formData, item_condition: e.target.value })
                }
                >
                    <option>New</option>
                    <option>Like New</option>
                    <option>Good</option>
                    <option>Fair</option>
                </select>

                {formData.listing_type === "Rent" && (
    <>
        <label>Rental Duration</label>
        <select
            value={formData.rental_unit}
            onChange={(e) =>
                setFormData({
                    ...formData,
                    rental_unit: e.target.value
                })
            }
        >
            <option value="Day">Per Day</option>
            <option value="Week">Per Week</option>
            <option value="Month">Per Month</option>
        </select>
    </>
)}

                <label>Price (₹)</label>
                <input
                    type="number"
                    min="0"
                    placeholder="Enter price"
                    value={formData.price}
                    onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                    }
                    required
                />

                <label>Item Image</label>
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                        setSelectedImage(e.target.files[0] || null)
                    }
                />
                {formError && (
                    <p className="marketplace-error">{formError}</p>
                )}
                <div className="listing-modal-actions">
                    <button
                        type="button"
                        onClick={() => setShowForm(false)}
                    >
                        Cancel
                    </button>

                    <button type="submit" disabled={submitting}>
                        {submitting ? "Publishing..." : "Publish Listing"}
                    </button>
                </div>
            </form>

        </div>
    </div>
)}
        </div>
    );
}

export default Marketplace;