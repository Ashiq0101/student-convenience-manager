import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaHotel, FaCar, FaHome, FaUtensils, FaBell } from "react-icons/fa";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", profilePic: "" });
  const [selectedFile, setSelectedFile] = useState(null);
  const [unseenNotifications, setUnseenNotifications] = useState(0);
  const [preferences, setPreferences] = useState({
    riderGender: "",
    rideType: "",
    housingLocation: "",
    housingRentRange: { min: "", max: "" },
    mealPriceRange: { min: "", max: "" },
  });
  const [editingPreferences, setEditingPreferences] = useState(false);
  const navigate = useNavigate();

  const fetchProfile = async () => {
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
        setUser(data);
        setFormData({ name: data.name, email: data.email, profilePic: data.profilePic || "" });
        setPreferences(data.preferences || preferences);
        if (data.notifications) {
          setUnseenNotifications(data.notifications.length);
        }
      } else {
        alert("Failed to fetch profile");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("/auth");
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleSaveChanges = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("User not authenticated");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);

    if (selectedFile) {
      formDataToSend.append("profilePic", selectedFile);
    }

    try {
      const response = await fetch("http://localhost:5000/api/profile/update", {
        method: "POST",
        headers: { Authorization: token },
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        alert("Profile updated successfully!");
        setUser(data);
        setIsEditing(false);
        setSelectedFile(null);
        setUnseenNotifications((prev) => prev + 1);
        fetchProfile();
      } else {
        alert("Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const handleSavePreferences = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch("http://localhost:5000/api/profile/preferences", {
        method: "PUT",
        headers: {
          Authorization: token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ preferences }),
      });

      if (response.ok) {
        alert("Preferences saved");
        setEditingPreferences(false);
        fetchProfile();
      } else {
        alert("Failed to save preferences");
      }
    } catch (err) {
      console.error("Error saving preferences:", err);
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="profile-container">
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

      <div className="profile-content">
        <img
          src={user.profilePic ? `http://localhost:5000${user.profilePic}` : `https://ui-avatars.com/api/?name=${user.name}&background=random`}
          alt="Profile"
          className="profile-pic"
        />

        {!isEditing ? (
          <>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <button className="edit-btn" onClick={handleEditClick}>Edit Profile</button>
          </>
        ) : (
          <div className="edit-profile-form">
            <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Enter new name" />
            <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="Enter new email" />
            <input type="file" className="file-upload" onChange={handleFileChange} />
            <button className="save-btn" onClick={handleSaveChanges}>Save Changes</button>
          </div>
        )}

        <h3>Saved Preferences</h3>
        {!editingPreferences ? (
          <div className="preferences-box">
            <p><strong>Preferred Rider Gender:</strong> {preferences.riderGender || "Not set"}</p>
            <p><strong>Ride Type:</strong> {preferences.rideType || "Not set"}</p>
            <p><strong>Housing Location:</strong> {preferences.housingLocation || "Not set"}</p>
            <p><strong>Housing Rent Range:</strong> {preferences.housingRentRange.min || "?"} - {preferences.housingRentRange.max || "?"}</p>
            <p><strong>Meal Price Range:</strong> {preferences.mealPriceRange.min || "?"} - {preferences.mealPriceRange.max || "?"}</p>
            <button className="edit-preferences-btn" onClick={() => setEditingPreferences(true)}>Edit Preferences</button>
          </div>
        ) : (
          <div className="edit-preferences-form">
            <label>Preferred Rider Gender:
              <select value={preferences.riderGender} onChange={(e) => setPreferences({ ...preferences, riderGender: e.target.value })}>
                <option value="">Select</option>
                <option value="any">Any</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <label>Ride Type:
              <select value={preferences.rideType} onChange={(e) => setPreferences({ ...preferences, rideType: e.target.value })}>
                <option value="">Select</option>
                <option value="bike">Bike</option>
                <option value="car">Car</option>
                <option value="any">Any</option>
              </select>
            </label>
            <label>Housing Location:
              <input type="text" value={preferences.housingLocation} onChange={(e) => setPreferences({ ...preferences, housingLocation: e.target.value })} />
            </label>
            <label>Housing Rent Range:
              <input type="number" placeholder="Min" value={preferences.housingRentRange.min} onChange={(e) => setPreferences({ ...preferences, housingRentRange: { ...preferences.housingRentRange, min: e.target.value } })} />
              <input type="number" placeholder="Max" value={preferences.housingRentRange.max} onChange={(e) => setPreferences({ ...preferences, housingRentRange: { ...preferences.housingRentRange, max: e.target.value } })} />
            </label>
            <label>Meal Price Range:
              <input type="number" placeholder="Min" value={preferences.mealPriceRange.min} onChange={(e) => setPreferences({ ...preferences, mealPriceRange: { ...preferences.mealPriceRange, min: e.target.value } })} />
              <input type="number" placeholder="Max" value={preferences.mealPriceRange.max} onChange={(e) => setPreferences({ ...preferences, mealPriceRange: { ...preferences.mealPriceRange, max: e.target.value } })} />
            </label>
            <button className="save-btn" onClick={handleSavePreferences}>Save Preferences</button>
            <button className="cancel-btn" onClick={() => setEditingPreferences(false)}>Cancel</button>
          </div>
        )}

        <h3>Discussion Forum</h3>
        <Link to="/discussion-forum" className="discussion-btn">Go to Discussion Forum</Link>

        <h3>Customer Support & FAQs</h3>
        <Link to="/faq" className="faq-btn">View FAQs</Link>
        <Link to="/support" className="support-btn">Contact Support</Link>
      </div>

      <footer className="footer">© 2025 Student Convenience Manager</footer>
      {user.admin && (
        <div className="admin-section">
          <h3>🛠 Admin Tools</h3>
          <p>You have administrative access.</p>
          <Link to="/admin/manage-users" className="admin-btn">Manage Users</Link>
          <Link to="/admin/view-requests" className="admin-btn">View Requests</Link> {/* ✅ Add this line */}
          <button className="admin-btn">View Site Analytics</button>
          <button className="admin-btn">Moderate Forums</button>
        </div>
      )}



    </div>
  );
};

export default Profile;