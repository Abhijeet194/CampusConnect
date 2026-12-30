
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/marketplace.css";
import "../styles/incomingPurchaseRequests.css";

function IncomingRentalRequests() {
    const API_URL = import.meta.env.VITE_API_URL;
    const navigate = useNavigate();

    const [incomingRequests, setIncomingRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(true);
    const [requestError, setRequestError] = useState("");

    useEffect(() => {
        const fetchIncomingRequests = async () => {
            try {
                const token = sessionStorage.getItem("token");

                const response = await fetch(
                    `${API_URL}/api/rentals/incoming`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load rental requests."
                    );
                }

                setIncomingRequests(data.requests || []);

            } catch (err) {
                setRequestError(err.message);
            } finally {
                setRequestsLoading(false);
            }
        };

        fetchIncomingRequests();
    }, [API_URL]);

    const handleRentalStatus = async (requestId, status) => {
        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                `${API_URL}/api/rentals/${requestId}/status`,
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
                throw new Error(
                    data.message || "Failed to update rental request."
                );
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

    const handleMarkReturned = async (requestId) => {
        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                `${API_URL}/api/rentals/${requestId}/return`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to mark rental as returned."
                );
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

    return (
        <div className="marketplace-container">
            <button className="incoming-purchasebackbtn" onClick={() => navigate("/my-listings")}>
                ← Back to My Listings
            </button>

            <div className="incoming-rental-header">
    <h1>Incoming Rental Requests</h1>
    <p>Manage rental requests from other students.</p>
</div>

            <div className="requests-heading">
                <h2>Rental Requests</h2>
                <span className="request-count">
                    {incomingRequests.filter(
                        (request) => request.status === "Pending"
                    ).length} Pending
                </span>
            </div>

            {requestsLoading && <p>Loading rental requests...</p>}

            {requestError && (
                <p className="error-message">{requestError}</p>
            )}

            {!requestsLoading && !requestError &&
                incomingRequests.length === 0 && (
                    <p className="empty-requests">
                        No incoming rental requests.
                    </p>
                )}

            <div className="incoming-requests-list">
                {incomingRequests.map((request) => (
                    <div className="incoming-request-card" key={request.id}>
                        {request.marketplace_listings?.image_url && (
    <img
        src={request.marketplace_listings.image_url}
        alt={request.marketplace_listings?.title || "Rental Item"}
        className="listing-image"
    />
)}

<div className="request-card-top">
    <h3 className="incoming-request-title">
        {request.marketplace_listings?.title || "Rental Item"}
    </h3>

                            <span className={`request-status ${request.status.toLowerCase()}`}>
                                {request.status}
                            </span>
                        </div>
                        <p className="request-price">
    ₹{request.marketplace_listings?.price}
    {" / "}
    {request.marketplace_listings?.rental_unit}
</p>

                        <p className="request-renter">
                            Requested by:{" "}
                            <strong>
                                {request.users?.full_name || "Student"}
                            </strong>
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
                                <strong>Rental Period</strong>
                                <span>
                                    {request.start_date} to {request.end_date}
                                </span>
                            </p>

                            <p>
                                <strong>Message</strong>
                                <span>
                                    {request.message || "No message provided"}
                                </span>
                            </p>
                        </div>

                        {request.status === "Pending" && (
                            <div className="request-actions">
                                <button
                                    className="approve-btn"
                                    onClick={() => {
                                        if (window.confirm(
                                            "Are you sure you want to approve this rental request?"
                                        )) {
                                            handleRentalStatus(
                                                request.id,
                                                "Approved"
                                            );
                                        }
                                    }}
                                >
                                    Approve
                                </button>

                                <button
                                    className="reject-btn"
                                    onClick={() => {
                                        if (window.confirm(
                                            "Are you sure you want to reject this rental request?"
                                        )) {
                                            handleRentalStatus(
                                                request.id,
                                                "Rejected"
                                            );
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
                                        if (window.confirm(
                                            "Are you sure you want to mark this item as returned?"
                                        )) {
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
        </div>
    );
}

export default IncomingRentalRequests;
