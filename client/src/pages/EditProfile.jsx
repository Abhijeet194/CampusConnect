import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../styles/editProfile.css";

function EditProfile() {
    const API_URL = import.meta.env.VITE_API_URL;
    const navigate = useNavigate();
    const user = JSON.parse(sessionStorage.getItem("user"));

    const [fullName, setFullName] = useState(user?.full_name || "");
    const [mobileNumber, setMobileNumber] = useState(
        user?.mobile_number || ""
    );
    const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
            `${API_URL}/api/auth/profile`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    full_name: fullName.trim(),
                    mobile_number: mobileNumber.trim()
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Profile update failed.");
            return;
        }

        sessionStorage.setItem("user", JSON.stringify(data.user));

        alert("Profile updated successfully!");
        navigate("/dashboard");

    } catch (error) {
        console.error("Profile update error:", error);
        alert("Unable to connect to the server.");
    }
};

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <h1>Edit Profile</h1>
                        <p>Update your personal information.</p>
                    </div>
                </header>

                <section className="edit-profile-card">
                    <form className="edit-profile-form" onSubmit={handleSubmit}>
                        <div>
                            <label>Full Name</label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label>Mobile Number</label>
                            <input
                                type="tel"
                                value={mobileNumber}
                                onChange={(e) => setMobileNumber(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label>Email</label>
                            <input
                                type="email"
                                value={user?.email || ""}
                                disabled
                            />
                        </div>
                        <div className="edit-profile-actions">
                        <button type="submit">
                            Save Changes
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/dashboard")}
                        >
                            Cancel
                        </button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default EditProfile;