import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import "../styles/adminDashboard.css";
import Sidebar from "../components/Sidebar";

function AdminDashboard() {
    const API_URL = import.meta.env.VITE_API_URL;
    const [complaints, setComplaints] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const token = sessionStorage.getItem("token");

    const headers = useMemo(() => ({
    Authorization: `Bearer ${token}`
}), [token]);

    const fetchData = useCallback(async () => {
        try {
            const responses = await Promise.all([
                fetch(`${API_URL}/api/complaints/all`, { headers }),
                fetch(`${API_URL}/api/resources/all`, { headers }),
                fetch(`${API_URL}/api/events`, { headers })
            ]);

            const data = await Promise.all(
                responses.map(response => response.json())
            );

            if (responses.some(response => !response.ok)) {
                throw new Error("Unable to load admin dashboard data.");
            }

            setComplaints(data[0].complaints || []);
            setBookings(data[1].bookings || []);
            setEvents(data[2].events || []);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
        }, [headers]);

    useEffect(() => {
    fetchData();
}, [fetchData]);

    const updateComplaint = async (id, status) => {
        try {
            const response = await fetch(
                `${API_URL}/api/complaints/${id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        ...headers,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok) throw new Error(data.message);

            setMessage("Complaint status updated.");
            fetchData();

        } catch (error) {
            setMessage(error.message);
        }
    };

    const updateBooking = async (id, status) => {
        try {
            const response = await fetch(
                `${API_URL}/api/resources/${id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        ...headers,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok) throw new Error(data.message);

            setMessage("Booking status updated.");
            fetchData();

        } catch (error) {
            setMessage(error.message);
        }
    };

    if (loading) {
    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="dashboard-main">
                <div className="admin-page">Loading dashboard...</div>
            </main>
        </div>
    );
}

    return (
    <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
            <div className="admin-page">
                <header className="admin-header">
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>Manage campus activities and requests.</p>
                    </div>

                    <Link to="/dashboard">Student Dashboard</Link>
                </header>

                {message && <div className="admin-message">{message}</div>}

                <div className="admin-stats">
                    <div className="admin-stat-card">
                        <h3>{complaints.length}</h3>
                        <p>Total Complaints</p>
                    </div>

                    <div className="admin-stat-card">
                        <h3>{bookings.length}</h3>
                        <p>Total Bookings</p>
                    </div>

                    <div className="admin-stat-card">
                        <h3>{events.length}</h3>
                        <p>Campus Events</p>
                    </div>
                </div>

                <section className="admin-section">
                    <h2>Complaint Management</h2>

                    {complaints.length === 0 ? (
                        <p>No complaints found.</p>
                    ) : complaints.map(complaint => (
                        <div className="admin-item" key={complaint.id}>
                            <div>
                                <h3>{complaint.title}</h3>
                                <p>{complaint.description}</p>
                                <p>Category: {complaint.category}</p>
                                <p>Reported by: {complaint.users?.full_name}</p>
                                <strong>
    Status: <span className={`status-${complaint.status.toLowerCase().replace(" ", "-")}`}>
        {complaint.status}
    </span>
</strong>
                            </div>

                            <select
                                value={complaint.status}
                                onChange={e =>
                                    updateComplaint(complaint.id, e.target.value)
                                }
                            >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                            </select>
                        </div>
                    ))}
                </section>

                <section className="admin-section">
                    <h2>Resource Booking Management</h2>

                    {bookings.length === 0 ? (
                        <p>No bookings found.</p>
                    ) : bookings.map(booking => (
                        <div className="admin-item" key={booking.id}>
                            <div>
                                <h3>{booking.resources?.name}</h3>
                                <p>
                                    {booking.users?.role === "faculty" ? "Faculty" : "Student"}:{" "}
                                    {booking.users?.full_name}
                                </p>
                                <p>Date: {booking.booking_date}</p>
                                <p>Purpose: {booking.purpose}</p>
                                <p>
                                    Priority:{" "}
                                    <strong className={booking.priority === "Priority" ? "priority-high" : "priority-normal"}>
                                        {booking.priority}
                                    </strong>
                                </p>
                                <strong>Status: {booking.status}</strong>
                            </div>

                            {booking.status === "Pending" && (
                                <div className="booking-actions">
                                    <button onClick={() =>
                                        updateBooking(booking.id, "Approved")
                                    }>
                                        Approve
                                    </button>

                                    <button onClick={() =>
                                        updateBooking(booking.id, "Rejected")
                                    }>
                                        Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </section>

                <section className="admin-section">
                    <h2>Campus Events</h2>

                    <p>Total events: {events.length}</p>
                    <br />

                    <Link to="/events">Manage Events</Link>
                </section>
            </div>
        </main>
    </div>
);
}

export default AdminDashboard;