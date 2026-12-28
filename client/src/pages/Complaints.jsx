import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import "../styles/complaints.css";
import Sidebar from "../components/Sidebar";

function Complaints() {
    const API_URL = import.meta.env.VITE_API_URL;
    const [complaints, setComplaints] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("Electricity");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const token = sessionStorage.getItem("token");

    const fetchComplaints = useCallback(async () => {
        try {
            const response = await fetch(
                `${API_URL}/api/complaints/my`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setComplaints(data.complaints);
            } else {
                setMessage(data.message || "Unable to load complaints");
            }
        } catch {
    setMessage("Server connection failed");
}
    }, [API_URL, token]);

    useEffect(() => {
    fetchComplaints();
}, [fetchComplaints]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(
                `${API_URL}/api/complaints`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title,
                        description,
                        category
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Complaint submitted successfully!");
                setTitle("");
                setDescription("");
                setCategory("Electricity");
                fetchComplaints();
            } else {
                setMessage(data.message || "Submission failed");
            }
        } catch {
    setMessage("Server connection failed");
} finally {
            setLoading(false);
        }
    };

    return (
    <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
            <div className="complaints-container">
                <h1>Complaint Management</h1>
                <p className="complaints-subtitle">
                    Submit and track your campus complaints.
                </p>
                <Link to="/dashboard" className="back-link">
                        Back to Dashboard
                    </Link>

                <div className="complaint-form-card">
                    <h2>Submit a Complaint</h2>

                    <form onSubmit={handleSubmit}>
                        <label>Complaint Title</label>
                        <input
                            type="text"
                            placeholder="Enter complaint title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            maxLength={150}
                        />

                        <label>Description</label>
                        <textarea
                            placeholder="Describe your issue"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        />

                        <label>Category</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option>Electricity</option>
                            <option>Water</option>
                            <option>Cleanliness</option>
                            <option>Infrastructure</option>
                            <option>Other</option>
                        </select>

                        <button type="submit" disabled={loading}>
                            {loading ? "Submitting..." : "Submit Complaint"}
                        </button>
                    </form>

                    {message && <p className="complaint-message">{message}</p>}
                </div>

                <div className="complaint-list">
                    <h2>My Complaints</h2>

                    {complaints.length === 0 ? (
                        <p>No complaints submitted yet.</p>
                    ) : (
                        complaints.map((complaint) => (
                            <div className="complaint-item" key={complaint.id}>
                                <h3>{complaint.title}</h3>
                                <p>{complaint.description}</p>
                                <p>Category: {complaint.category}</p>
                                <span className={`status ${complaint.status.toLowerCase().replace(" ", "-")}`}>
                                    {complaint.status}
                                </span>
                                <small>
                                    {new Date(complaint.created_at).toLocaleString()}
                                </small>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </main>
    </div>
);
}

export default Complaints;
