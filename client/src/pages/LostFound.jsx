import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import "../styles/lostFound.css";
import Sidebar from "../components/Sidebar";

function LostFound() {
    const API_URL = import.meta.env.VITE_API_URL;
    const [items, setItems] = useState([]);
    const [myItems, setMyItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [form, setForm] = useState({
        item_name: "",
        description: "",
        category: "",
        item_type: "Lost",
        location: "",
        contact_phone: ""
    });

    const token = sessionStorage.getItem("token");

    const fetchItems = useCallback(async () => {
        try {
            const [allResponse, myResponse] = await Promise.all([
                fetch(`${API_URL}/api/lost-found`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/api/lost-found/my`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            const allData = await allResponse.json();
            const myData = await myResponse.json();

            if (!allResponse.ok || !myResponse.ok) {
                throw new Error("Unable to load lost and found items.");
            }

            setItems(allData.items || []);
            setMyItems(myData.items || []);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
        }, [API_URL, token]);

    useEffect(() => {
    fetchItems();
}, [fetchItems]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        setMessage("Please select a valid image.");
        return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setMessage("");
};

    
const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
        let image_url = null;

        // Upload image if selected
        if (imageFile) {
            const imageFormData = new FormData();
            imageFormData.append("image", imageFile);

            const uploadResponse = await fetch(
                `${API_URL}/api/lost-found/upload-image`,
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
                throw new Error(
                    uploadData.message || "Image upload failed."
                );
            }

            image_url = uploadData.image_url;
        }

        // Submit report
        const response = await fetch(
            `${API_URL}/api/lost-found`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...form,
                    image_url
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to report item.");
        }

        setMessage("Item reported successfully!");

        setForm({
            item_name: "",
            description: "",
            category: "",
            item_type: "Lost",
            location: "",
            contact_phone: ""
        });

        setImageFile(null);
        setImagePreview("");

        await fetchItems();

    } catch (error) {
        setMessage(error.message);
    }
};


    const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this report?"
    );

    if (!confirmDelete) return;

    setMessage("");

    try {
        const response = await fetch(
            `${API_URL}/api/lost-found/${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete report.");
        }

        setMessage("Report deleted successfully!");
        await fetchItems();

    } catch (error) {
        setMessage(error.message);
    }
};

    if (loading) {
    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="dashboard-main">
                <div className="lost-found-page">Loading items...</div>
            </main>
        </div>
    );
}

    return (
    <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
            <div className="lost-found-page">
                <header className="lost-found-header">
                    <div>
                        <h1>Lost & Found</h1>
                        <p>Report lost belongings and help others find their items.</p>
                    </div>

                    <Link to="/dashboard" className="back-link">
                        Back to Dashboard
                    </Link>
                </header>

                {message && <div className="lost-found-message">{message}</div>}

                <section className="lost-found-section">
                    <h2>Report an Item</h2>

                    <form onSubmit={handleSubmit} className="lost-found-form">
                        <label>Item Name</label>
                        <input
                            type="text"
                            name="item_name"
                            value={form.item_name}
                            onChange={handleChange}
                            placeholder="Enter item name"
                            required
                        />

                        <label>Description</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe the item"
                            required
                        />

                        <label>Upload Item Image</label>
                        <input
                            type="file"
                            accept="image/png, image/jpeg, image/webp"
                            onChange={handleImageChange}
                        />

                        {imagePreview && (
                            <div className="image-preview">
                                <img src={imagePreview} alt="Item preview" />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImageFile(null);
                                        setImagePreview("");
                                    }}
                                >
                                    Remove Image
                                </button>
                            </div>
                        )}

                        <label>Category</label>
                        <select
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select category</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Documents">Documents</option>
                            <option value="Accessories">Accessories</option>
                            <option value="Clothing">Clothing</option>
                            <option value="Other">Other</option>
                        </select>

                        <label>Report Type</label>
                        <select
                            name="item_type"
                            value={form.item_type}
                            onChange={handleChange}
                            required
                        >
                            <option value="Lost">I Lost This Item</option>
                            <option value="Found">I Found This Item</option>
                        </select>

                        <label>Location</label>
                        <input
                            type="text"
                            name="location"
                            value={form.location}
                            onChange={handleChange}
                            placeholder="Where was it lost or found?"
                            required
                        />

                        <label>Mobile Number</label>
                        <input
                            type="tel"
                            name="contact_phone"
                            value={form.contact_phone}
                            onChange={handleChange}
                            placeholder="Enter your mobile number"
                            pattern="[+]?[0-9]{10,14}"
                            title="Enter a valid mobile number (10–14 digits)"
                            required
                        />

                        <button type="submit">Submit Report</button>
                    </form>
                </section>

                <section className="lost-found-section">
                    <h2>Open Reports</h2>

                    {items.length === 0 ? (
                        <p>No open reports available.</p>
                    ) : (
                        <div className="lost-found-grid">
                            {items.map((item) => (
                                <div className="lost-found-card" key={item.id}>
                                    <span className={`item-type ${item.item_type.toLowerCase()}`}>
                                        {item.item_type}
                                    </span>

                                    {item.image_url && (
                                        <img
                                            src={item.image_url}
                                            alt={item.item_name}
                                            className="lost-found-item-image"
                                        />
                                    )}

                                    <h3>{item.item_name}</h3>
                                    <p>{item.description}</p>

                                    <div className="item-details">
                                        <span>Category: {item.category}</span>
                                        <span>Location: {item.location}</span>
                                        <span>
                                            Reported by: {item.users?.full_name || "Campus User"}
                                        </span>
                                        <span>Mobile Number: {item.contact_phone}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="lost-found-section">
                    <h2>My Reports</h2>

                    {myItems.length === 0 ? (
                        <p>You haven't reported any items yet.</p>
                    ) : (
                        <div className="my-reports-list">
                            {myItems.map((item) => (
                                <div className="my-report-card" key={item.id}>
                                    <div>
                                    {item.image_url && (
                                        <img
                                            src={item.image_url}
                                            alt={item.item_name}
                                            className="lost-found-item-image"
                                        />
                                    )}

                                    <h3>{item.item_name}</h3>
                                    <p>{item.item_type} · {item.category}</p>
                                    <p>Location: {item.location}</p>
                                </div>

                                    <span className={`item-status ${item.status.toLowerCase()}`}>
                                        {item.status}
                                    </span>

                                    <button
                                        type="button"
                                        className="delete-report-btn"
                                        onClick={() => handleDelete(item.id)}
                                    >
                                        Delete
                                    </button>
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

export default LostFound;