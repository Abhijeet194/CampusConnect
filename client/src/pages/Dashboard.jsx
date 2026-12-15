import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem("user"));

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">
        <h2>CampusConnect</h2>

        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/complaints">Complaints</NavLink>
          <NavLink to="/resources">Resource Booking</NavLink>
          <NavLink to="/lost-found">Lost & Found</NavLink>
          <NavLink to="/events">Campus Events</NavLink>
          {user?.role === "admin" && (
  <NavLink to="/admin">Admin Dashboard</NavLink>
)}
        </nav>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p className="dashboard-user">
              Welcome back, {user.full_name}!
            </p>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <section className="dashboard-grid">

          <div className="dashboard-card">
            <h3>My Profile</h3>
            <p>Name: {user.full_name}</p>
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>
          </div>

          <div className="dashboard-card">
            <h3>Complaints</h3>
            <p>Submit and track campus complaints.</p>
          </div>

          <div className="dashboard-card">
            <h3>Resource Booking</h3>
            <p>Book campus labs, classrooms and equipment.</p>
          </div>

          <div className="dashboard-card">
            <h3>Lost & Found</h3>
            <p>Report lost items and find missing belongings.</p>
          </div>

          <div className="dashboard-card">
            <h3>Campus Events</h3>
            <p>Explore upcoming college events.</p>
          </div>

        </section>
      </main>
    </div>
  );
}

export default Dashboard;