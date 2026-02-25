import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaUser, FaBell } from "react-icons/fa";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userHistory, setUserHistory] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [unseenNotifications, setUnseenNotifications] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/admin/users", {
          headers: { Authorization: token },
        });

        if (!res.ok) {
          alert("Access denied.");
          return navigate("/profile");
        }

        const data = await res.json();
        setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };

    const fetchProfileNotifications = async () => {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/profile/me", {
        headers: { Authorization: token },
      });
      const data = await res.json();
      if (data.notifications) setUnseenNotifications(data.notifications.length);
    };

    fetchUsers();
    fetchProfileNotifications();
  }, [navigate]);

  const handleDelete = async (user) => {
    if (!window.confirm(`Are you sure you want to delete ${user.name}?`)) return;
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost:5000/api/admin/delete-user/${user._id}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });

      if (res.ok) {
        setUsers(users.filter((u) => u._id !== user._id));
        alert("User deleted.");
      } else {
        alert("Failed to delete user.");
      }
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const handleViewHistory = async (user) => {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost:5000/api/admin/user/${user._id}/history`, {
        headers: { Authorization: token },
      });

      if (res.ok) {
        const history = await res.json();
        setSelectedUser(user);
        setUserHistory(history);
        setShowModal(true);
      } else {
        alert("Failed to fetch history");
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("/auth");
  };

  return (
    <div className="manage-users-container">
      {/* ✅ Reuse Navbar from Profile */}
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
          <li><Link to="/">Meals</Link></li>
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

      <div className="manage-users-box">
        <h2>Manage Users</h2>
        <table className="users-table">
          <thead>
            <tr>
              <th>Profile</th>
              <th>Name</th>
              <th>Email</th>
              <th>Class</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="user-row">
                <td>
                  <img
                    src={
                      user.profilePic
                        ? `http://localhost:5000${user.profilePic}`
                        : `https://ui-avatars.com/api/?name=${user.name}`
                    }
                    alt="Profile"
                    style={{
                      width: "50px",
                      height: "50px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid #d32f2f"
                    }}
                  />
                </td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.class || (user.admin ? "Admin" : "N/A")}</td>
                <td>
                  <button className="view-history-btn" onClick={() => handleViewHistory(user)}>View History</button>
                  {!user.admin && (
                    <button className="delete-user-btn" onClick={() => handleDelete(user)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="history-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedUser.name}'s History</h3>
            <ul className="history-list">
              {userHistory.length ? (
                userHistory.map((h, i) => (
                  <li key={i}>
                    <strong>{new Date(h.timestamp).toLocaleString()}</strong>: {h.message}
                  </li>
                ))
              ) : (
                <li>No history available.</li>
              )}
            </ul>
            <button className="close-modal-btn" onClick={() => setShowModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
