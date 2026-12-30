import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "../styles/sidebar.css";

function Sidebar() {
    const API_URL = import.meta.env.VITE_API_URL;
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");
    const [theme, setTheme] = useState(
    localStorage.getItem(`campusconnect-theme-${user.id}`) || "light"
);

useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(`campusconnect-theme-${user.id}`, theme);
}, [theme, user.id]);
    const [hasMarketplaceNotification, setHasMarketplaceNotification] = useState(false);
    const location = useLocation();
    const [hasLostFoundNotification, setHasLostFoundNotification] = useState(false);

    useEffect(() => {
        const fetchNotifications = async () => {
            if (user?.role !== "student") return;

            try {
                const token = sessionStorage.getItem("token");

                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const [purchaseResponse, rentalResponse] = await Promise.all([
                    fetch(`${API_URL}/api/purchases/incoming`, {
                        headers
                    }),
                    fetch(`${API_URL}/api/rentals/incoming`, {
                        headers
                    })
                ]);

                if (!purchaseResponse.ok || !rentalResponse.ok) {
                    throw new Error("Failed to fetch notifications");
                }

                const purchaseData = await purchaseResponse.json();
                const rentalData = await rentalResponse.json();

                const pendingPurchases = (purchaseData.requests || [])
                    .filter(request => request.status === "Pending");

                const pendingRentals = (rentalData.requests || [])
                    .filter(request => request.status === "Pending");

                setHasMarketplaceNotification(
                    pendingPurchases.length + pendingRentals.length > 0
                );

            } catch (error) {
                console.error("Sidebar notification error:", error);
            }
        };

        fetchNotifications();
    }, [user?.role]);

    useEffect(() => {
    if (user?.role !== "student" || !user?.id) return;

    const storageKey = `lostFoundLastSeen_${user.id}`;

    // Clear notification when Lost & Found is opened
    if (location.pathname === "/lost-found") {
        localStorage.setItem(storageKey, Date.now().toString());
        setHasLostFoundNotification(false);
        return;
    }

    const fetchLostFoundNotifications = async () => {
        try {
            const token = sessionStorage.getItem("token");

            const response = await fetch(
                `${API_URL}/api/lost-found`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch Lost & Found reports.");
            }

            const data = await response.json();

            const lastSeen = localStorage.getItem(storageKey);

            // First visit: establish a baseline without notifying about old reports
            if (!lastSeen) {
                localStorage.setItem(storageKey, Date.now().toString());
                setHasLostFoundNotification(false);
                return;
            }

            const hasNewReports = (data.items || []).some(item =>
                item.user_id !== user.id &&
                new Date(item.created_at).getTime() > Number(lastSeen)
            );

            setHasLostFoundNotification(hasNewReports);

        } catch (error) {
            console.error("Lost & Found notification error:", error);
        }
    };

    fetchLostFoundNotifications();
}, [user?.id, user?.role, location.pathname]);

    return (
        <aside className="sidebar">
            <h2>CampusConnect</h2>

            <nav>
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/complaints">Complaints</NavLink>
                <NavLink to="/resources">Resource Booking</NavLink>
                <NavLink to="/lost-found" className="sidebar-marketplace-link">
    Lost & Found
    {user?.role === "student" && hasLostFoundNotification && (
        <span className="sidebar-notification-dot"></span>
    )}
</NavLink>
                <NavLink to="/events">Campus Events</NavLink>

                <NavLink to="/marketplace" className="sidebar-marketplace-link">
                    Marketplace
                    {user?.role === "student" && hasMarketplaceNotification && (
                        <span className="sidebar-notification-dot"></span>
                    )}
                </NavLink>

                {user?.role === "admin" && (
                    <NavLink to="/admin">Admin Dashboard</NavLink>
                )}
            </nav>
            <button
    className="theme-toggle-btn"
    onClick={() => setTheme(theme === "light" ? "dark" : "light")}
>
    {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
</button>
        </aside>
    );
}

export default Sidebar;