import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import "../styles/events.css";
import Sidebar from "../components/Sidebar";

function Events() {
    const API_URL = import.meta.env.VITE_API_URL;
    const [events, setEvents] = useState([]);
    const [myEvents, setMyEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const user = JSON.parse(sessionStorage.getItem("user") || "{}");
    const token = sessionStorage.getItem("token");
    const isAdmin = user.role === "admin";
    const isFaculty = user.role === "faculty";
    const canCreateEvents = isAdmin || isFaculty;

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        event_date: "",
        event_time: "",
        location: ""
    });

    const fetchEvents = useCallback(async () => {
        try {
            const response = await fetch(
                `${API_URL}/api/events`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load events.");
            }

            setEvents(data.events || []);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }, [API_URL, token]);

    const fetchMyEvents = useCallback(async () => {
    try {
        const response = await fetch(
            `${API_URL}/api/events/my`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load your events.");
        }

        setMyEvents(data.events || []);
    } catch (error) {
        setMessage(error.message);
    }
}, [API_URL, token]);

    useEffect(() => {
    fetchEvents();

    if (isFaculty) {
        fetchMyEvents();
    }
}, [fetchEvents, fetchMyEvents, isFaculty]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/api/events`,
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
                throw new Error(data.message || "Unable to create event.");
            }

            setMessage("Event created successfully!");

            setForm({
                title: "",
                description: "",
                category: "",
                event_date: "",
                event_time: "",
                location: ""
            });

            await fetchEvents();
            if (isFaculty) {
    await fetchMyEvents();
}
        } catch (error) {
            setMessage(error.message);
        }
    };

    if (loading) {
    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="dashboard-main">
                <div className="events-page">Loading events...</div>
            </main>
        </div>
    );
}

    return (
    <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
            <div className="events-page">
                <header className="events-header">
                    <div>
                        <h1>Campus Events</h1>
                        <p>Discover upcoming activities and events on campus.</p>
                    </div>

                    <Link to="/dashboard" className="back-link">
                        Back to Dashboard
                    </Link>
                </header>

                {message && <div className="event-message">{message}</div>}

                {canCreateEvents && (
                    <section className="events-section">
                        <h2>Create New Event</h2>

                        <form className="event-form" onSubmit={handleSubmit}>
                            <label>Event Title</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="Enter event title"
                                required
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe the event"
                                required
                            />

                            <label>Category</label>
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select category</option>
                                {["Technical", "Cultural", "Sports", "Workshop", "Other"].map(category => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>

                            <label>Event Date</label>
                            <input
                                type="date"
                                name="event_date"
                                value={form.event_date}
                                onChange={handleChange}
                                required
                            />

                            <label>Event Time</label>
                            <input
                                type="time"
                                name="event_time"
                                value={form.event_time}
                                onChange={handleChange}
                                required
                            />

                            <label>Location</label>
                            <input
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                placeholder="Enter event location"
                                required
                            />

                            <button type="submit">Create Event</button>
                        </form>
                    </section>
                )}

                {isFaculty && (
                    <section className="events-section">
                        <h2>My Events</h2>

                        {myEvents.length === 0 ? (
                            <p>You haven't created any events yet.</p>
                        ) : (
                            <div className="events-grid">
                                {myEvents.map(event => (
                                    <article className="event-card" key={event.id}>
                                        <span className="event-category">
                                            {event.category}
                                        </span>

                                        <h3>{event.title}</h3>
                                        <p>{event.description}</p>

                                        <div className="event-details">
                                            <span>📅 {event.event_date}</span>
                                            <span>🕒 {event.event_time}</span>
                                            <span>📍 {event.location}</span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                <section className="events-section">
                    <h2>All Campus Events</h2>

                    {events.length === 0 ? (
                        <p>No campus events available currently.</p>
                    ) : (
                        <div className="events-grid">
                            {events.map(event => (
                                <article className="event-card" key={event.id}>
                                    <span className="event-category">
                                        {event.category}
                                    </span>

                                    <h3>{event.title}</h3>
                                    <p>{event.description}</p>

                                    <div className="event-details">
                                        <span>📅 {event.event_date}</span>
                                        <span>🕒 {event.event_time}</span>
                                        <span>📍 {event.location}</span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    </div>
);
}

export default Events;