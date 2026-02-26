import { Outlet, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaUser, FaBell, FaUtensils, FaHome, FaStore, FaShoppingBag } from "react-icons/fa";
import API from "../api";
const Layout = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [unseenNotifications, setUnseenNotifications] = useState(0);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.replace("/auth");
        return;
      }

      try {
        const res = await fetch("${API}/api/profile/me", {
          headers: { Authorization: token },
        });
        const data = await res.json();
        setUser(data);

        if (data.notifications) {
          setUnseenNotifications(data.notifications.length);
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        navigate("/");
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("/auth");
  };

  return (
    <div className="main-content">
      {/* ✅ Navbar */}
      <nav className="navbar">
        <h1 className="nav-title">
          <Link to="/" style={{ textDecoration: "none", color: "white" }}>
            Student Convenience Manager
          </Link>
        </h1>
        <ul className="nav-links">
          <li><Link to="/housing">Housing</Link></li>
          <li><Link to="/ride-sharing">Ride Sharing</Link></li>
          <li><Link to="/">Transport</Link></li>
          <li><Link to="/meals">Meals</Link></li>
          <li><Link to="/profile"><FaUser /> Profile</Link></li>
          <li>
            <Link to="/notifications" className="notification-link">
              <FaBell /> Notifications
              {unseenNotifications > 0 && (
                <span className="notification-badge">{unseenNotifications}</span>
              )}
            </Link>
          </li>
          <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
        </ul>
      </nav>

      {/* ✅ Page Content */}
      <div style={{ paddingTop: "100px" }}>
        <Outlet />
      </div>

      {/* ✅ Footer */}
      <footer className="footer">
        © 2025 Student Convenience Manager
      </footer>
    </div>
  );
};

export default Layout;
