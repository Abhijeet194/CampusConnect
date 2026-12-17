
import { Link, useLocation } from "react-router-dom";
import "../styles/navbar.css";

function Navbar() {
    const location = useLocation();

    return (
        <nav className="public-navbar">
            <Link to="/login" className="navbar-brand">
                CampusConnect
            </Link>

            <div className="navbar-links">
                <Link to="/about">
                About
                </Link>
                <Link
                    to="/login"
                    className={location.pathname === "/login" ? "active" : ""}
                >
                    Login
                </Link>

                <Link
                    to="/register"
                    className={location.pathname === "/register" ? "active" : ""}
                >
                    Register
                </Link>
            </div>
        </nav>
    );
}

export default Navbar;
