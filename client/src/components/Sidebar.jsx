import { NavLink } from "react-router-dom";

function Sidebar() {
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");

    return (
        <aside className="sidebar">
            <h2>CampusConnect</h2>

            <nav>
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/complaints">Complaints</NavLink>
                <NavLink to="/resources">Resource Booking</NavLink>
                <NavLink to="/lost-found">Lost & Found</NavLink>
                <NavLink to="/events">Campus Events</NavLink>
                <NavLink to="/marketplace">Marketplace</NavLink>

                {user?.role === "admin" && (
                    <NavLink to="/admin">Admin Dashboard</NavLink>
                )}
            </nav>
        </aside>
    );
}

export default Sidebar;