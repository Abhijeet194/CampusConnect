import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/marketplace.css";
import Sidebar from "../components/Sidebar";

function Marketplace() {
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");

    const [activeTab, setActiveTab] = useState("All");
    const [search, setSearch] = useState("");

    const [listings, setListings] = useState([]);
    const [myListings, setMyListings] = useState([]);
    const [myListingsLoading, setMyListingsLoading] = useState(false);
    const [myListingsError, setMyListingsError] = useState("");
    const navigate = useNavigate();
    const [incomingRequests, setIncomingRequests] = useState([]);
    const [myRentalRequests, setMyRentalRequests] = useState([]);
    const [myPurchaseRequests, setMyPurchaseRequests] = useState([]);
    const [incomingPurchaseRequests, setIncomingPurchaseRequests] = useState([]);

    const [purchaseMessage, setPurchaseMessage] = useState("");
    const [purchaseSubmitting, setPurchaseSubmitting] = useState(false);
    const [purchaseError, setPurchaseError] = useState("");

    const [purchaseRequestsLoading, setPurchaseRequestsLoading] = useState(false);
    const [incomingPurchaseLoading, setIncomingPurchaseLoading] = useState(false);
    const [purchaseRequestsError, setPurchaseRequestsError] = useState("");
    const [incomingPurchaseError, setIncomingPurchaseError] = useState("");
    const [myRequestsLoading, setMyRequestsLoading] = useState(false);
    const [myRequestsError, setMyRequestsError] = useState("");
    const [requestsLoading, setRequestsLoading] = useState(false);
    const [requestError, setRequestError] = useState("");
    const [selectedListing, setSelectedListing] = useState(null);
    const [rentalStartDate, setRentalStartDate] = useState("");
    const [rentalEndDate, setRentalEndDate] = useState("");
    const [rentalMessage, setRentalMessage] = useState("");
    const [rentalSubmitting, setRentalSubmitting] = useState(false);
    const [rentalError, setRentalError] = useState("");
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

useEffect(() => {
    const fetchMyListings = async () => {
        if (user?.role !== "student") return;

        setMyListingsLoading(true);
        setMyListingsError("");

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
                throw new Error(data.message || "Failed to fetch your listings.");
            }

            setMyListings(data.listings || []);

        } catch (err) {
            setMyListingsError(err.message);
        } finally {
            setMyListingsLoading(false);
        }
    };

    fetchMyListings();
}, []);

useEffect(() => {
    const fetchIncomingRequests = async () => {
        if (user?.role !== "student") return;

        setRequestsLoading(true);
        setRequestError("");

        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/rentals/incoming",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load rental requests.");
            }

            setIncomingRequests(data.requests || []);

        } catch (err) {
            setRequestError(err.message);
        } finally {
            setRequestsLoading(false);
        }
    };

    fetchIncomingRequests();
}, []);

useEffect(() => {
    const fetchMyRentalRequests = async () => {
        if (user?.role !== "student") return;

        setMyRequestsLoading(true);
        setMyRequestsError("");

        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/rentals/my",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load your rental requests.");
            }

            setMyRentalRequests(data.requests || []);

        } catch (err) {
            setMyRequestsError(err.message);
        } finally {
            setMyRequestsLoading(false);
        }
    };

    fetchMyRentalRequests();
}, []);

useEffect(() => {
    const fetchMyPurchaseRequests = async () => {
        if (user?.role !== "student") return;

        setPurchaseRequestsLoading(true);
        setPurchaseRequestsError("");

        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/purchases/my",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load purchase requests."
                );
            }

            setMyPurchaseRequests(data.requests || []);

        } catch (err) {
            setPurchaseRequestsError(err.message);
        } finally {
            setPurchaseRequestsLoading(false);
        }
    };

    fetchMyPurchaseRequests();
}, []);

useEffect(() => {
    const fetchIncomingPurchaseRequests = async () => {
        if (user?.role !== "student") return;

        setIncomingPurchaseLoading(true);
        setIncomingPurchaseError("");

        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/purchases/incoming",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load incoming purchase requests."
                );
            }

            setIncomingPurchaseRequests(data.requests || []);

        } catch (err) {
            setIncomingPurchaseError(err.message);
        } finally {
            setIncomingPurchaseLoading(false);
        }
    };

    fetchIncomingPurchaseRequests();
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


const handleRentalRequest = async (e) => {
    e.preventDefault();

    setRentalError("");

    if (!rentalStartDate || !rentalEndDate) {
        setRentalError("Please select both rental dates.");
        return;
    }

    if (rentalEndDate < rentalStartDate) {
        setRentalError("End date cannot be before start date.");
        return;
    }

    setRentalSubmitting(true);

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            "http://localhost:5000/api/rentals",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    listing_id: selectedListing.id,
                    start_date: rentalStartDate,
                    end_date: rentalEndDate,
                    message: rentalMessage
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Rental request failed.");
        }

        // Refresh My Rental Requests
        const requestsResponse = await fetch(
            "http://localhost:5000/api/rentals/my",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const requestsData = await requestsResponse.json();

        if (!requestsResponse.ok) {
            throw new Error(
                requestsData.message || "Request submitted, but refreshing the list failed."
            );
        }

        setMyRentalRequests(requestsData.requests || []);

        alert("Rental request submitted successfully!");

        setRentalStartDate("");
        setRentalEndDate("");
        setRentalMessage("");
        setSelectedListing(null);

    } catch (err) {
        setRentalError(err.message);
    } finally {
        setRentalSubmitting(false);
    }
};

const handlePurchaseRequest = async (e) => {
    e.preventDefault();

    setPurchaseError("");
    setPurchaseSubmitting(true);

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            "http://localhost:5000/api/purchases",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    listing_id: selectedListing.id,
                    message: purchaseMessage
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Purchase request failed.");
        }

        // Refresh buyer's purchase requests
        const requestsResponse = await fetch(
            "http://localhost:5000/api/purchases/my",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const requestsData = await requestsResponse.json();

        if (!requestsResponse.ok) {
            throw new Error(
                requestsData.message || "Request submitted, but refreshing failed."
            );
        }

        setMyPurchaseRequests(requestsData.requests || []);

        alert("Purchase request submitted successfully!");

        setPurchaseMessage("");
        setSelectedListing(null);

    } catch (err) {
        setPurchaseError(err.message);
    } finally {
        setPurchaseSubmitting(false);
    }
};


const handleRentalStatus = async (requestId, status) => {
    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `http://localhost:5000/api/rentals/${requestId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update rental request.");
        }

        setIncomingRequests((prev) =>
            prev.map((request) =>
                request.id === requestId
                    ? { ...request, status }
                    : request
            )
        );

        alert(data.message || `Request ${status.toLowerCase()} successfully.`);

    } catch (err) {
        alert(err.message);
    }
};

const handlePurchaseStatus = async (requestId, status) => {
    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `http://localhost:5000/api/purchases/${requestId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update purchase request.");
        }

        // Refresh incoming purchase requests
        const requestsResponse = await fetch(
            "http://localhost:5000/api/purchases/incoming",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const requestsData = await requestsResponse.json();

        if (!requestsResponse.ok) {
            throw new Error("Status updated, but refreshing requests failed.");
        }

        setIncomingPurchaseRequests(requestsData.requests || []);

        // Refresh marketplace listings
        const listingsResponse = await fetch(
            "http://localhost:5000/api/marketplace",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const listingsData = await listingsResponse.json();

        if (listingsResponse.ok) {
            setListings(listingsData.listings || []);
        }

        alert(data.message || `Purchase request ${status.toLowerCase()} successfully.`);

    } catch (err) {
        alert(err.message);
    }
};


const handleCancelPurchaseRequest = async (requestId) => {
    if (!window.confirm("Are you sure you want to cancel this purchase request?")) {
        return;
    }

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `http://localhost:5000/api/purchases/${requestId}/cancel`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to cancel purchase request.");
        }

        // Refresh my purchase requests
        const requestsResponse = await fetch(
            "http://localhost:5000/api/purchases/my",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const requestsData = await requestsResponse.json();

        if (!requestsResponse.ok) {
            throw new Error("Request cancelled, but refreshing the list failed.");
        }

        setMyPurchaseRequests(requestsData.requests || []);

        alert(data.message || "Purchase request cancelled successfully.");

    } catch (err) {
        alert(err.message);
    }
};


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

        setListings((prev) =>
            prev.filter((listing) => listing.id !== listingId)
        );

        setSelectedListing(null);

        alert(data.message || "Listing removed successfully.");

    } catch (err) {
        alert(err.message);
    }
};



const handleMarkReturned = async (requestId) => {
    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `http://localhost:5000/api/rentals/${requestId}/return`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to mark rental as returned.");
        }

        setIncomingRequests((prev) =>
            prev.map((request) =>
                request.id === requestId
                    ? { ...request, status: "Returned" }
                    : request
            )
        );

        alert(data.message || "Item marked as returned successfully.");

    } catch (err) {
        alert(err.message);
    }
};

const handleCancelRentalRequest = async (requestId) => {
    if (!window.confirm("Are you sure you want to cancel this rental request?")) {
        return;
    }

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `http://localhost:5000/api/rentals/${requestId}/cancel`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to cancel rental request.");
        }

        setMyRentalRequests((prev) =>
            prev.map((request) =>
                request.id === requestId
                    ? { ...request, status: "Cancelled" }
                    : request
            )
        );

        alert(data.message || "Rental request cancelled successfully.");

    } catch (err) {
        alert(err.message);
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
        <div className="marketplace-header-actions">
            <button
                className="my-listings-btn"
                onClick={() => navigate("/my-listings")}
            >
                My Listings
            </button>

            <button
                className="add-listing-btn"
                onClick={() => setShowForm(true)}
            >
                + Add Listing
            </button>
        </div>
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


{user?.role === "student" && (
    <section className="incoming-requests-section">
        <div className="requests-heading">
            <div>
                <h2>My Rental Requests</h2>
                <p>Track the items you have requested from other students.</p>
            </div>
            <span className="request-count">
                {myRentalRequests.filter(r => r.status === "Pending").length} Pending
            </span>
        </div>

        {myRequestsLoading && <p>Loading your rental requests...</p>}

        {myRequestsError && (
            <p className="error-message">{myRequestsError}</p>
        )}

        {!myRequestsLoading && !myRequestsError && myRentalRequests.length === 0 && (
            <p className="empty-requests">You haven't requested any rental items yet.</p>
        )}

        <div className="incoming-requests-list">
            {myRentalRequests.map((request) => (
                <div className="incoming-request-card" key={request.id}>
                    <div className="request-card-top">
                        <h3>{request.marketplace_listings?.title || "Rental Item"}</h3>

                        <span className={`request-status ${request.status.toLowerCase()}`}>
                            {request.status}
                        </span>
                    </div>

                    <div className="request-details">
                        <p>
                            <strong>Rental Period</strong>
                            <span>{request.start_date} to {request.end_date}</span>
                        </p>

                        <p>
                            <strong>Message</strong>
                            <span>{request.message || "No message provided"}</span>
                        </p>
                    </div>
                    {request.status === "Pending" && (
                <div className="request-actions">
            <button
                className="reject-btn"
                onClick={() => handleCancelRentalRequest(request.id)}
            >
                    Cancel Request
            </button>
        </div>
)}
                </div>
            ))}
        </div>
    </section>
)}

{user?.role === "student" && (
    <section className="incoming-requests-section">
        <div className="requests-heading">
            <div>
                <h2>My Purchase Requests</h2>
                <p>Track the items you have requested to buy.</p>
            </div>

            <span className="request-count">
                {myPurchaseRequests.filter(r => r.status === "Pending").length} Pending
            </span>
        </div>

        {purchaseRequestsLoading && <p>Loading purchase requests...</p>}

        {purchaseRequestsError && (
            <p className="error-message">{purchaseRequestsError}</p>
        )}

        {!purchaseRequestsLoading && !purchaseRequestsError &&
            myPurchaseRequests.length === 0 && (
                <p className="empty-requests">
                    You haven't requested to purchase any items yet.
                </p>
            )}

        <div className="incoming-requests-list">
            {myPurchaseRequests.map((request) => (
                <div className="incoming-request-card" key={request.id}>
                    <div className="request-card-top">
                        <h3>
                            {request.marketplace_listings?.title || "Purchase Item"}
                        </h3>

                        <span className={`request-status ${request.status.toLowerCase()}`}>
                            {request.status}
                        </span>
                    </div>

                    <div className="request-details">
                        <p>
                            <strong>Price</strong>
                            <span>₹{request.marketplace_listings?.price ?? "N/A"}</span>
                        </p>

                        <p>
                            <strong>Message</strong>
                            <span>{request.message || "No message provided"}</span>
                        </p>
                    </div>
                    {request.status === "Pending" && (
                <div className="request-actions">
            <button
                className="reject-btn"
                onClick={() => handleCancelPurchaseRequest(request.id)}
            >
                Cancel Request
            </button>
        </div>
)}
                </div>
            ))}
        </div>
    </section>
)}
        
{user?.role === "student" && (
    <section className="incoming-requests-section">
        <div className="requests-heading">
            <div>
                <h2>Incoming Rental Requests</h2>
                <p>Manage requests from other students.</p>
            </div>
            <span className="request-count">
                {incomingRequests.filter(r => r.status === "Pending").length} Pending
            </span>
        </div>

        {requestsLoading && <p>Loading rental requests...</p>}
        {requestError && <p className="error-message">{requestError}</p>}

        {!requestsLoading && !requestError && incomingRequests.length === 0 && (
            <p className="empty-requests">No incoming rental requests.</p>
        )}

        <div className="incoming-requests-list">
            {incomingRequests.map((request) => (
                <div className="incoming-request-card" key={request.id}>
                    <div className="request-card-top">
                        <h3>{request.marketplace_listings?.title || "Rental Item"}</h3>
                        <span className={`request-status ${request.status.toLowerCase()}`}>
                            {request.status}
                        </span>
                    </div>

                    <p className="request-renter">
                        Requested by: <strong>{request.users?.full_name || "Student"}</strong>
                    </p>

                    <div className="request-details">
                        <p>
                            <strong>Rental Period</strong>
                            <span>{request.start_date} to {request.end_date}</span>
                        </p>

                        <p>
                            <strong>Message</strong>
                            <span>{request.message || "No message provided"}</span>
                        </p>
                    </div>

                    {request.status === "Pending" && (
    <div className="request-actions">
        <button
            className="approve-btn"
            onClick={() => {
                const confirmed = window.confirm(
                    "Are you sure you want to approve this rental request?"
                );

                if (confirmed) {
                    handleRentalStatus(request.id, "Approved");
                }
            }}
        >
            Approve
        </button>

        <button
            className="reject-btn"
            onClick={() => {
                const confirmed = window.confirm(
                    "Are you sure you want to reject this rental request?"
                );

                if (confirmed) {
                    handleRentalStatus(request.id, "Rejected");
                }
            }}
        >
            Reject
        </button>
    </div>
)}

{request.status === "Approved" && (
    <div className="request-actions">
        <button
            className="approve-btn"
            onClick={() => {
                const confirmed = window.confirm(
                    "Are you sure you want to mark this item as returned?"
                );

                if (confirmed) {
                    handleMarkReturned(request.id);
                }
            }}
        >
            Mark as Returned
        </button>
    </div>
)}
                </div>
            ))}
        </div>
    </section>
)}


{user?.role === "student" && (
    <section className="incoming-requests-section">
        <div className="requests-heading">
            <div>
                <h2>Incoming Purchase Requests</h2>
                <p>Manage requests from students interested in buying your items.</p>
            </div>

            <span className="request-count">
                {incomingPurchaseRequests.filter(r => r.status === "Pending").length} Pending
            </span>
        </div>

        {incomingPurchaseLoading && <p>Loading purchase requests...</p>}

        {incomingPurchaseError && (
            <p className="error-message">{incomingPurchaseError}</p>
        )}

        {!incomingPurchaseLoading && !incomingPurchaseError &&
            incomingPurchaseRequests.length === 0 && (
                <p className="empty-requests">
                    No incoming purchase requests.
                </p>
            )}

        <div className="incoming-requests-list">
            {incomingPurchaseRequests.map((request) => (
                <div className="incoming-request-card" key={request.id}>
                    <div className="request-card-top">
                        <h3>
                            {request.marketplace_listings?.title || "Purchase Item"}
                        </h3>

                        <span className={`request-status ${request.status.toLowerCase()}`}>
                            {request.status}
                        </span>
                    </div>

                    <p className="request-renter">
                        Requested by: <strong>{request.users?.full_name || "Student"}</strong>
                    </p>

                    <div className="request-details">
                        <p>
                            <strong>Price</strong>
                            <span>₹{request.marketplace_listings?.price ?? "N/A"}</span>
                        </p>

                        <p>
                            <strong>Message</strong>
                            <span>{request.message || "No message provided"}</span>
                        </p>
                    </div>

                    {request.status === "Pending" && (
                        <div className="request-actions">
                            <button
                                className="approve-btn"
                                onClick={() => handlePurchaseStatus(request.id, "Approved")}
                            >
                                Approve
                            </button>

                            <button
                                className="reject-btn"
                                onClick={() => handlePurchaseStatus(request.id, "Rejected")}
                            >
                                Reject
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    </section>
)}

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
                    <div
                        className="listing-card"
                        key={listing.id}
                        onClick={() => setSelectedListing(listing)}
                    >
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
{selectedListing && (
    <div
        className="listing-modal-overlay"
        onClick={() => setSelectedListing(null)}
    >
        <div
            className="listing-modal"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="listing-modal-header">
                <h2>Item Details</h2>
                <button onClick={() => setSelectedListing(null)}>
                    ✕
                </button>
            </div>

            {selectedListing.image_url ? (
                <img
                    src={selectedListing.image_url}
                    alt={selectedListing.title}
                    className="listing-image"
                />
            ) : (
                <div className="listing-image-placeholder">
                    No Image
                </div>
            )}

            <h2 className="listing-modal-title">
                {selectedListing.title}
            </h2>

            <p>{selectedListing.description}</p>

            <h2 className="listing-modal-price">
                ₹{selectedListing.price}
                {selectedListing.listing_type === "Rent" &&
                    ` / ${selectedListing.rental_unit}`}
            </h2>

            <p>Category: {selectedListing.category}</p>
            <p>Condition: {selectedListing.item_condition}</p>
            <p>Listed by: {selectedListing.users?.full_name || "Student"}</p>
            <p>Type: {selectedListing.listing_type}</p>
            {selectedListing.listing_type === "Rent" &&
    selectedListing.seller_id !== user.id && (
        <form onSubmit={handleRentalRequest} className="rental-request-form">

            <h3>Request to Rent</h3>

            <label>Start Date</label>
            <input
                type="date"
                value={rentalStartDate}
                min={new Date().toLocaleDateString("en-CA", {
                    timeZone: "Asia/Kolkata"
                })}
                onChange={(e) => setRentalStartDate(e.target.value)}
                required
            />

            <label>End Date</label>
            <input
                type="date"
                value={rentalEndDate}
                min={rentalStartDate || new Date().toLocaleDateString("en-CA", {
                    timeZone: "Asia/Kolkata"
                })}
                onChange={(e) => setRentalEndDate(e.target.value)}
                required
            />

            <label>Message to Seller (Optional)</label>
            <textarea
                rows="3"
                placeholder="Why do you need this item?"
                value={rentalMessage}
                onChange={(e) => setRentalMessage(e.target.value)}
            />

            {rentalError && (
                <p className="marketplace-error">{rentalError}</p>
            )}

            <button type="submit" disabled={rentalSubmitting}>
                {rentalSubmitting ? "Submitting..." : "Send Rental Request"}
            </button>

        </form>
    )}

    {selectedListing.listing_type === "Sale" &&
    selectedListing.seller_id !== user.id && (
        <form
            onSubmit={handlePurchaseRequest}
            className="rental-request-form"
        >
            <h3>Request to Buy</h3>

            <label>Message to Seller (Optional)</label>

            <textarea
                rows="3"
                placeholder="I'm interested in purchasing this item..."
                value={purchaseMessage}
                onChange={(e) => setPurchaseMessage(e.target.value)}
            />

            {purchaseError && (
                <p className="marketplace-error">{purchaseError}</p>
            )}

            <button type="submit" disabled={purchaseSubmitting}>
                {purchaseSubmitting ? "Submitting..." : "Send Purchase Request"}
            </button>
        </form>
    )}

    {selectedListing.seller_id === user.id &&
    selectedListing.status === "Available" && (
        <button
            type="button"
            className="reject-btn"
            onClick={() => handleRemoveListing(selectedListing.id)}
        >
            Remove Listing
        </button>
    )}

            <button
                type="button"
                onClick={() => setSelectedListing(null)}
            >
                Close
            </button>
        </div>
    </div>
)}
        </div>
    );
}

export default Marketplace;