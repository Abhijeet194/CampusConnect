import { useEffect, useState } from "react";
import "../styles/incomingPurchaseRequests.css";
import "../styles/marketplace.css";
import { useNavigate } from "react-router-dom";

function IncomingPurchaseRequests() {
    const API_URL = import.meta.env.VITE_API_URL;
    const navigate = useNavigate();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const handleRequestStatus = async (requestId, status) => {
    const message =
        status === "Approved"
            ? "Are you sure you want to approve this purchase request? The listing will be marked as Sold, and other pending requests will be rejected."
            : "Are you sure you want to reject this purchase request?";

    if (!window.confirm(message)) {
        return;
    }

    try {
    const response = await fetch(
        `${API_URL}/api/purchases/${requestId}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${sessionStorage.getItem("token")}`
            },
            body: JSON.stringify({ status })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to update request.");
    }

    setRequests((previousRequests) => {
    const selectedRequest = previousRequests.find(
        (request) => request.id === requestId
    );

    return previousRequests.map((request) => {
        if (request.id === requestId) {
            return { ...request, status };
        }

        if (
            status === "Approved" &&
            request.listing_id === selectedRequest?.listing_id &&
            request.status === "Pending"
        ) {
            return { ...request, status: "Rejected" };
        }

        return request;
    });
});

    alert(data.message || `Request ${status.toLowerCase()} successfully.`);
} catch (err) {
    alert(err.message);
}
};

    useEffect(() => {
    const fetchRequests = async () => {
        try {
            const response = await fetch(
                `${API_URL}/api/purchases/incoming`,
                {
                    headers: {
                        Authorization: `Bearer ${sessionStorage.getItem("token")}`
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch requests.");
            }

            setRequests(result.requests || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    fetchRequests();
}, [API_URL]);

    return (
    <div className="marketplace-container">
        <button className="incoming-purchasebackbtn" onClick={() => navigate("/my-listings")}>
    ← Back to My Listings
</button>
        <div className="incoming-requests-header">
    <h1>Incoming Purchase Requests</h1>
    <p>Manage purchase requests from other students.</p>
</div>

<div className="requests-heading">
    <h2>Purchase Requests</h2>
    <span className="request-count">
        {requests.filter(
            (request) => request.status === "Pending"
        ).length} Pending
    </span>
</div>

        {loading && <p>Loading purchase requests...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && requests.length === 0 && (
            <p>No purchase requests received yet.</p>
        )}

        <div className="incoming-requests-list">
            {requests.map((request) => (
                <div className="incoming-request-card" key={request.id}>
    {request.marketplace_listings?.image_url && (
        <img
            src={request.marketplace_listings.image_url}
            alt={request.marketplace_listings.title || "Item"}
            className="listing-image"
        />
    )}

    <div className="request-card-top">
        <h3 className="incoming-request-title">
            {request.marketplace_listings?.title || "Item"}
        </h3>

        <span className={`request-status ${request.status.toLowerCase()}`}>
            {request.status}
        </span>
    </div>

    <p className="incoming-request-price">
        ₹{request.marketplace_listings?.price ?? "N/A"}
    </p>

    <p className="request-renter">
        Buyer: <strong>{request.users?.full_name || "Unknown"}</strong>
    </p>

    <div className="request-details">
        <p>
            <strong>Email</strong>
            <span>{request.users?.email || "Not available"}</span>
        </p>

        <p>
            <strong>Mobile</strong>
            <span>{request.users?.mobile_number || "Not available"}</span>
        </p>

        <p>
            <strong>Message</strong>
            <span>{request.message || "No message"}</span>
        </p>
    </div>

    {request.status === "Pending" && (
        <div className="request-actions">
            <button
                className="approve-btn"
                onClick={() => handleRequestStatus(request.id, "Approved")}
            >
                Approve
            </button>

            <button
                className="reject-btn"
                onClick={() => handleRequestStatus(request.id, "Rejected")}
            >
                Reject
            </button>
        </div>
    )}
</div>
            ))}
        </div>
    </div>
);
}

export default IncomingPurchaseRequests;