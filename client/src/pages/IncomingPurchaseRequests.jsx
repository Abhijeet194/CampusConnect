import { useEffect, useState } from "react";
import "../styles/incomingPurchaseRequests.css";
import { useNavigate } from "react-router-dom";

function IncomingPurchaseRequests() {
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
        `http://localhost:5000/api/purchases/${requestId}/status`,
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
                "http://localhost:5000/api/purchases/incoming",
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
}, []);

    return (
    <div className="incoming-requests-page">
        <button onClick={() => navigate("/my-listings")}>
    ← Back to My Listings
</button>
        <h2>Incoming Purchase Requests</h2>

        {loading && <p>Loading purchase requests...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && requests.length === 0 && (
            <p>No purchase requests received yet.</p>
        )}

        <div className="incoming-requests-grid">
            {requests.map((request) => (
                <div className="incoming-request-card" key={request.id}>
    {request.marketplace_listings?.image_url && (
        <img
            src={request.marketplace_listings.image_url}
            alt={request.marketplace_listings.title || "Item"}
            className="incoming-request-image"
        />
    )}

    <h3>
        {request.marketplace_listings?.title || "Item"}
    </h3>

                   <p className="incoming-request-price">
    ₹{request.marketplace_listings?.price ?? "N/A"}
</p>

                    <p><strong>Buyer:</strong> {request.users?.full_name || "Unknown"}</p>
<p><strong>Email:</strong> {request.users?.email || "Not available"}</p>
<p>
    <strong>Mobile:</strong>{" "}
    {request.users?.mobile_number || "Not available"}
</p>
<p><strong>Message:</strong> {request.message || "No message"}</p>

                    <p>
    Status:{" "}
    <span className={`incoming-request-status ${request.status.toLowerCase()}`}>
        {request.status}
    </span>
</p>

{request.status === "Pending" && (
    <div className="incoming-request-actions">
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