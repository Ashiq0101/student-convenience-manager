import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaHome, FaCar, FaUtensils, FaUser, FaHotel, FaBell } from "react-icons/fa";
import API from "../api";
const HomePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [unseenNotifications, setUnseenNotifications] = useState(0);

  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.replace("/auth");
        return;
      }

      try {
        const response = await fetch("${API}/api/profile/me", {
          method: "GET",
          headers: { Authorization: token },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch user data");
        }

        const userData = await response.json();
        setUser(userData);

        // ✅ Count unseen notifications
        if (userData.notifications) {
          setUnseenNotifications(userData.notifications.length);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("/auth");
  };

  return (
    <div className="homepage-container">
      {/* Navbar */}


      {/* Hero Section */}
      <header className="hero-section">
        <h2 className="hero-title">Welcome, {user ? user.name : "Guest"}!</h2>
        <p className="hero-subtitle">Helping students with housing, transport, and meals</p>
      </header>

      {/* Button Grid Section */}
      <div className="button-grid">
        <Link to="/housing" className="feature-btn"><FaHotel /> Housing</Link>
        <Link to="/ride-sharing" className="feature-btn"><FaCar /> Ride Sharing</Link>
        <Link to="/transport" className="feature-btn"><FaHome /> Transport</Link>
        <Link to="/meals" className="feature-btn"><FaUtensils /> Meals</Link>
        <Link to="/profile" className="feature-btn"><FaUser /> Profile</Link>
      </div>

      {/* Footer */}
      <footer className="footer">
        © 2025 Student Convenience Manager
      </footer>
    </div>
  );
};

export default HomePage;
