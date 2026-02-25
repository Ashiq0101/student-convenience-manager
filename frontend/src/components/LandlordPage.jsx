import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaTrash, FaInfoCircle } from "react-icons/fa";

const LandlordPage = () => {
  const [landlord, setLandlord] = useState(null);
  const [flats, setFlats] = useState([]);
  const [selectedFlat, setSelectedFlat] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    rentAmount: "",
    address: "",
    numberOfRooms: "",
    availableFrom: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchLandlord = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/landlord/profile", {
          headers: { Authorization: token },
        });

        if (res.ok) {
          const data = await res.json();
          setLandlord(data);
        } else {
          alert("Error fetching landlord profile");
        }
      } catch (error) {
        console.error("Error fetching landlord profile:", error);
      }
    };

    const fetchFlats = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/landlord/flats", {
          headers: { Authorization: token },
        });

        if (res.ok) {
          const data = await res.json();
          setFlats(data);
        } else {
          alert("Error fetching flats");
        }
      } catch (error) {
        console.error("Error fetching flats:", error);
      }
    };

    fetchLandlord();
    fetchFlats();
  }, [navigate]);

  if (!landlord) return <div>Loading...</div>;

  const handleBack = () => navigate(-1);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCancel = () => {
    setFormData({
      title: "",
      description: "",
      rentAmount: "",
      address: "",
      numberOfRooms: "",
      availableFrom: "",
    });
    setShowForm(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/landlord/flat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        alert("Flat listed successfully!");
        const newFlat = await res.json();
        setFlats((prev) => [...prev, newFlat]);
        setShowForm(false);
        setFormData({
          title: "",
          description: "",
          rentAmount: "",
          address: "",
          numberOfRooms: "",
          availableFrom: "",
        });
      } else {
        const data = await res.json();
        alert(data.error || "Error posting flat");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    }
  };

  const handleDeleteFlat = async (flatId) => {
    const token = localStorage.getItem("token");

    if (window.confirm("Are you sure you want to delete this flat?")) {
      try {
        const res = await fetch(`http://localhost:5000/api/landlord/flat/${flatId}`, {
          method: "DELETE",
          headers: {
            Authorization: token,
          },
        });

        if (res.ok) {
          alert("Flat deleted successfully!");
          setFlats(flats.filter((flat) => flat._id !== flatId));
          setSelectedFlat(null); // Close modal if deleted from inside
        } else {
          const data = await res.json();
          alert(data.error || "Failed to delete flat");
        }
      } catch (error) {
        console.error("Error deleting flat:", error);
        alert("Something went wrong.");
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="driver-page-container" style={{ paddingBottom: "120px" }}>
      <div className="profile-header">
        <h2 className="profile-heading">Landlord Profile</h2>
        <button onClick={handleBack} className="back-btn">
          <FaArrowLeft /> Back
        </button>
      </div>

      <div className="profile-box">
        <div className="profile-pic">
          <img
            src={`http://localhost:5000${landlord.profilePicture}`}
            alt="Profile"
            className="profile-image"
          />
        </div>

        <div className="driver-info">
          <h3 className="driver-name">{landlord.name}</h3>
          <p><strong>Email:</strong> {landlord.email}</p>
          <p><strong>Phone Number:</strong> {landlord.phoneNumber}</p>
        </div>
      </div>

      <div className="profile-box post-ride-box">
        <button
          className="post-ride-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel Posting" : "Post a Flat for Rent"}
        </button>
      </div>

      {showForm && (
        <div className="profile-box ride-form-box">
          <form onSubmit={handleFormSubmit} className="ride-form space-y-3">
            <input type="text" name="title" placeholder="Flat Title" className="form-input" value={formData.title} onChange={handleChange} required />
            <textarea name="description" placeholder="Flat Description" className="form-input" value={formData.description} onChange={handleChange} required />
            <input type="text" name="address" placeholder="Flat Address" className="form-input" value={formData.address} onChange={handleChange} required />
            <input type="number" name="rentAmount" placeholder="Rent Amount (TK)" className="form-input" value={formData.rentAmount} onChange={handleChange} required />
            <input type="number" name="numberOfRooms" placeholder="Number of Rooms" className="form-input" value={formData.numberOfRooms} onChange={handleChange} required />
            <input type="date" name="availableFrom" className="form-input" value={formData.availableFrom} onChange={handleChange} required />
            <div className="form-buttons">
              <button type="submit" className="post-ride-btn">Submit Flat</button>
              <button type="button" onClick={handleCancel} className="cancel-btn">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ==== Beautiful Flat Listing Table ==== */}
      <div className="ride-info" style={{ overflowX: "auto", marginTop: "30px" }}>
  <h3 style={{ marginBottom: "15px" }}>🏢 My Listed Flats</h3>
  {flats.length === 0 ? (
    <p>No flats posted yet.</p>
  ) : (
    <table className="ride-table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Address</th>
          <th>Available From</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {flats.map((flat) => (
          <tr key={flat._id}>
            <td>{flat.title}</td>
            <td>{flat.address}</td>
            <td>{formatDate(flat.availableFrom)}</td>
            <td>{flat.isAvailable ? "Available" : "Not Available"}</td>
            <td style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
  <button className="cancel-btn" onClick={() => handleDeleteFlat(flat._id)}>
    🗑️
  </button>
  <button className="post-ride-btn" onClick={() => setSelectedFlat(flat)}>
    ℹ️
  </button>
</td>
          </tr>
        ))}
      </tbody>
    </table>
  )}
</div>

      {/* ==== Popup Modal ==== */}
      {selectedFlat && (
        <div className="modal-overlay" onClick={() => setSelectedFlat(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedFlat.title}</h3>
            <p><strong>Description:</strong> {selectedFlat.description}</p>
            <p><strong>Address:</strong> {selectedFlat.address}</p>
            <p><strong>Rent:</strong> {selectedFlat.rentAmount} TK/month</p>
            <p><strong>Rooms:</strong> {selectedFlat.numberOfRooms}</p>
            <p><strong>Available From:</strong> {formatDate(selectedFlat.availableFrom)}</p>
            <p><strong>Status:</strong> {selectedFlat.isAvailable ? "Available" : "Not Available"}</p>
            <div style={{ marginTop: "20px", display: "flex", justifyContent: "space-between" }}>
              <button className="cancel-btn" onClick={() => handleDeleteFlat(selectedFlat._id)}>Delete Flat</button>
              <button className="post-ride-btn" onClick={() => setSelectedFlat(null)}>Back</button>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">© 2025 Student Convenience Manager</footer>
    </div>
  );
};

export default LandlordPage;
