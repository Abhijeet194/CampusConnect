import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import "../styles/resources.css";
import Sidebar from "../components/Sidebar";

function Resources() {
    const API_URL = import.meta.env.VITE_API_URL;
    const [resources, setResources] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        resource_id: "",
        booking_date: "",
        start_time: "",
        end_time: "",
        purpose: ""
    });

    const user = JSON.parse(sessionStorage.getItem("user") || "{}");

    const [resourceForm, setResourceForm] = useState({
        name: "",
        resource_type: "",
        description: "",
        location: "",
        capacity: ""
    });

    const token = sessionStorage.getItem("token");

    const fetchData = useCallback(async () => {
        try {
            const [resourceResponse, bookingResponse] = await Promise.all([
                fetch(`${API_URL}/api/resources`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),
                fetch(`${API_URL}/api/resources/my`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ]);

            const resourceData = await resourceResponse.json();
            const bookingData = await bookingResponse.json();

            if (!resourceResponse.ok || !bookingResponse.ok) {
                throw new Error("Unable to load resource information.");
            }

            setResources(resourceData.resources || resourceData);
            setBookings(bookingData.bookings || bookingData);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
        }, [API_URL, token]);

    useEffect(() => {
    fetchData();
}, [fetchData]);
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleResourceChange = (e) => {
    setResourceForm({
        ...resourceForm,
        [e.target.name]: e.target.value
    });
};

const handleAddResource = async (e) => {
    e.preventDefault();

    try {
        const response = await fetch(`${API_URL}/api/resources`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(resourceForm)
        });

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.message || "Unable to add resource.");
            return;
        }

        setMessage("Resource added successfully.");

        setResourceForm({
            name: "",
            resource_type: "",
            description: "",
            location: "",
            capacity: ""
        });

        fetchData();

    } catch (error) {
        setMessage("Server error while adding resource.");
    }
};

const handleDeleteResource = async (resourceId) => {
    const confirmed = window.confirm(
        "Are you sure you want to delete this resource?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/api/resources/${resourceId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.message || "Unable to delete resource.");
            return;
        }

        setMessage("Resource deleted successfully.");
        fetchData();

    } catch (error) {
        setMessage("Server error while deleting resource.");
    }
};

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/api/resources/book`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Booking failed.");
            }

            setMessage("Booking request submitted successfully!");

            setForm({
                resource_id: "",
                booking_date: "",
                start_time: "",
                end_time: "",
                purpose: ""
            });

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
                <div className="resources-page">Loading resources...</div>
            </main>
        </div>
    );
}

    return (
    <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
            <div className="resources-page">
                <header className="resources-header">
                    <div>
                        <h1>Resource Booking</h1>
                        <p>Book campus facilities for your academic activities.</p>
                    </div>

                    <Link to="/dashboard" className="back-link">
                        Back to Dashboard
                    </Link>
                </header>

                {message && <div className="resource-message">{message}</div>}

                <section className="resource-section">
                    {user?.role === "admin" && (
    <section className="resource-admin-form">
        <h2>Add New Resource</h2>

        <form onSubmit={handleAddResource}>
            <input
                type="text"
                name="name"
                placeholder="Resource Name"
                value={resourceForm.name}
                onChange={handleResourceChange}
                required
            />

            <select
    name="resource_type"
    value={resourceForm.resource_type}
    onChange={handleResourceChange}
    required
>
    <option value="">Select Resource Type</option>
    <option value="Laboratory">Laboratory</option>
    <option value="Classroom">Classroom</option>
    <option value="Seminar Hall">Seminar Hall</option>
    <option value="Sports Facility">Sports Facility</option>
    <option value="Other">Other</option>
</select>

            <textarea
                name="description"
                placeholder="Resource Description"
                value={resourceForm.description}
                onChange={handleResourceChange}
                required
            />

            <input
                type="text"
                name="location"
                placeholder="Resource Location"
                value={resourceForm.location}
                onChange={handleResourceChange}
                required
            />

            <input
                type="number"
                name="capacity"
                placeholder="Capacity"
                min="1"
                value={resourceForm.capacity}
                onChange={handleResourceChange}
                required
            />

            <button type="submit">Add Resource</button>
        </form>
    </section>
)}
                    <h2>Available Resources</h2>

                    <div className="resource-grid">
                        {resources.map((resource) => (
                            <div className="resource-card" key={resource.id}>
                                <span className="resource-type">
                                    {resource.resource_type}
                                </span>

                                <h3>{resource.name}</h3>
                                <p>{resource.description}</p>

                                <div className="resource-details">
                                    <span>Location: {resource.location}</span>
                                    <span>Capacity: {resource.capacity}</span>
                                </div>
                                {user?.role === "admin" && (
    <button
        className="delete-resource-btn"
        onClick={() => handleDeleteResource(resource.id)}
    >
        Delete Resource
    </button>
)}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="booking-section">
                    <h2>Request a Booking</h2>

                    <form onSubmit={handleSubmit} className="booking-form">
                        <label>Select Resource</label>
                        <select
                            name="resource_id"
                            value={form.resource_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Choose a resource</option>

                            {resources.map((resource) => (
                                <option key={resource.id} value={resource.id}>
                                    {resource.name}
                                </option>
                            ))}
                        </select>

                        <label>Booking Date</label>
                        <input
                            type="date"
                            name="booking_date"
                            value={form.booking_date}
                            onChange={handleChange}
                            required
                        />

                        <div className="time-fields">
                            <div>
                                <label>Start Time</label>
                                <input
                                    type="time"
                                    name="start_time"
                                    value={form.start_time}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>End Time</label>
                                <input
                                    type="time"
                                    name="end_time"
                                    value={form.end_time}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <label>Purpose</label>
                        <textarea
                            name="purpose"
                            value={form.purpose}
                            onChange={handleChange}
                            placeholder="Why do you need this resource?"
                            required
                        />

                        <button type="submit">Submit Booking Request</button>
                    </form>
                </section>

                <section className="my-bookings-section">
                    <h2>My Bookings</h2>

                    {bookings.length === 0 ? (
                        <p>No bookings found.</p>
                    ) : (
                        <div className="booking-list">
                            {bookings.map((booking) => (
                                <div className="booking-card" key={booking.id}>
                                    <div>
                                        <h3>
                                            {booking.resources?.name || "Campus Resource"}
                                        </h3>
                                        <p>Date: {booking.booking_date}</p>
                                        <p>
                                            Time: {booking.start_time} – {booking.end_time}
                                        </p>
                                        <p>Purpose: {booking.purpose}</p>
                                    </div>

                                    <span
                                        className={`booking-status ${booking.status
                                            .toLowerCase()
                                            .replace(" ", "-")}`}
                                    >
                                        {booking.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    </div>
);
}

export default Resources;