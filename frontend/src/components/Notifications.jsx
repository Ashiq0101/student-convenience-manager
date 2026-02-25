import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaBell, FaTrash } from "react-icons/fa";

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unseenNotifications, setUnseenNotifications] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/auth");
        return;
      }

      try {
        const response = await fetch("http://localhost:5000/api/profile/me", {
          method: "GET",
          headers: { Authorization: token },
        });

        const data = await response.json();
        if (response.ok) {
          setNotifications(data.notifications || []);

          // ✅ Count unseen notifications
          setUnseenNotifications(data.notifications?.length || 0);
        } else {
          console.error("Failed to fetch notifications:", data.error);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotifications();
  }, [navigate]);

  const deleteNotification = async (notificationId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:5000/api/profile/notifications/${notificationId}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });

      if (response.ok) {
        const updatedNotifications = notifications.filter(
          (notif) => notif._id !== notificationId
        );

        setNotifications(updatedNotifications);
        setUnseenNotifications(updatedNotifications.length); // ✅ Update unseen count
      } else {
        console.error("Failed to delete notification.");
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("/auth");
  };

  return (
    <div className="notifications-container">


      {/* ✅ User Notifications */}
      <div className="user-notifications-box">
        <h2>Notifications</h2>
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div key={notification._id} className="notification-item">
              {notification.message} 
              <span style={{ fontSize: "12px", color: "gray", marginLeft: "10px" }}>
                ({new Date(notification.timestamp).toLocaleString()})
              </span>
              <button className="delete-btn" onClick={() => deleteNotification(notification._id)}>
                <FaTrash />
              </button>
            </div>
          ))
        ) : (
          <p>No recent notifications.</p>
        )}
      </div>

      {/* ✅ Footer */}
      <footer className="footer">© 2025 Student Convenience Manager</footer>
    </div>
  );
};

export default Notifications;
