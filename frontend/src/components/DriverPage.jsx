import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

const DriverPage = () => {
  const [driver, setDriver] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    pickupPoint: "",
    destination: "",
    vehicleType: "",
    availableSeats: "",
    rideTime: "",
    notes: "",
  });

  const [rideStatus, setRideStatus] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedback, setFeedback] = useState({ comment: "", rating: 5 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDriver = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/driver/profile", {
          headers: { Authorization: token },
        });

        if (res.ok) {
          const data = await res.json();
          setDriver(data);
          if (data.activeRide) {
            setActiveRide(data.activeRide);
            setRideStatus("Active");
          }
        } else {
          alert("Error fetching driver profile");
        }
      } catch (error) {
        console.error("Error fetching driver profile:", error);
      }
    };

    fetchDriver();
  }, [navigate]);

  if (!driver) return <div>Loading...</div>;

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.replace("/auth");
  };

  const handleBack = () => navigate(-1);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCancel = () => {
    setFormData({
      pickupPoint: "",
      destination: "",
      vehicleType: "",
      availableSeats: "",
      rideTime: "",
      notes: "",
    });
    setShowForm(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/driver/ride", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Ride posted successfully!");
        setFormData({
          pickupPoint: "",
          destination: "",
          vehicleType: "",
          availableSeats: "",
          rideTime: "",
          notes: "",
        });
        setShowForm(false);
        setActiveRide(data);
        setRideStatus("Active");
      } else {
        alert(data.message || "Error posting ride");
      }
    } catch (err) {
      alert("Something went wrong.");
    }
  };

  const handleCompleteRide = () => {
    setShowFeedbackForm(true);
  };

  const submitFeedback = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/driver/feedback/${driver._id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({
          comment: feedback.comment,
          rating: feedback.rating,
          rideId: activeRide?._id || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Feedback submitted!");
        setShowFeedbackForm(false);
        setActiveRide(null);
        setRideStatus("Completed");
        setFeedback({ comment: "", rating: 5 });
      } else {
        alert(data.message || "Failed to submit feedback");
      }
    } catch (err) {
      alert("Error submitting feedback");
    }
  };

  const isRideActive = activeRide && rideStatus === "Active";

  return (
    <div className="driver-page-container" style={{ paddingBottom: "120px" }}>
      <div className="profile-header">
        <h2 className="profile-heading">Driver Profile</h2>
        <button onClick={handleBack} className="back-btn">
          <FaArrowLeft /> Back
        </button>
      </div>

      <div className="profile-box">
        <div className="profile-pic">
          <img
            src={`http://localhost:5000${driver.selfPicture}`}
            alt="Self Picture"
            className="profile-image"
          />
        </div>

        <div className="driver-info">
          <h3 className="driver-name">{driver.name}</h3>
          <p><strong>Email:</strong> {driver.email}</p>
          <p><strong>Phone Number:</strong> {driver.phoneNumber}</p>
          <h3>License</h3>
          <img
            src={`http://localhost:5000${driver.licensePicture}`}
            alt="License"
            className="license-image"
          />
        </div>
      </div>

      {rideStatus && (
        <div className="ride-status">
          <h3>Ride Status: {rideStatus}</h3>
        </div>
      )}

      {isRideActive && (
        <div className="ride-info">
          <h3>Active Ride Information</h3>
          <p><strong>Pickup Point:</strong> {activeRide.pickupPoint}</p>
          <p><strong>Destination:</strong> {activeRide.destination}</p>
          <p><strong>Vehicle Type:</strong> {activeRide.vehicleType}</p>
          <p><strong>Available Seats:</strong> {activeRide.availableSeats}</p>
          <p><strong>Ride Time:</strong> {activeRide.rideTime}</p>
          <p><strong>Notes:</strong> {activeRide.notes}</p>
          <button onClick={handleCompleteRide} className="complete-ride-btn">
            Complete Ride
          </button>
        </div>
      )}

      {showFeedbackForm && (
        <div className="feedback-form-box" style={{
          backgroundColor: "#f9f9f9",
          color: "#111",
          borderRadius: "12px",
          padding: "20px",
          margin: "20px auto",
          maxWidth: "600px",
          boxShadow: "0 0 10px rgba(0,0,0,0.1)"
        }}>
          <h3 style={{ marginBottom: "10px" }}>📝 Rate your ride experience</h3>
          <textarea
            placeholder="Write your feedback here..."
            value={feedback.comment}
            onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
            style={{ width: "100%", minHeight: "80px", padding: "10px", marginBottom: "10px", borderRadius: "8px", border: "1px solid #ccc" }}
          ></textarea>
          <input
            type="number"
            min="1"
            max="5"
            value={feedback.rating}
            onChange={(e) => setFeedback({ ...feedback, rating: parseInt(e.target.value) })}
            style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "8px", border: "1px solid #ccc" }}
          />
          <button onClick={submitFeedback} style={{
            backgroundColor: "#d32f2f",
            color: "#fff",
            border: "none",
            padding: "10px 20px",
            borderRadius: "8px",
            cursor: "pointer"
          }}>Submit Feedback</button>
        </div>
      )}

      {!isRideActive && (
        <div className="profile-box post-ride-box">
          <button
            className="post-ride-btn"
            onClick={() => setShowForm(!showForm)}
            disabled={isRideActive}
          >
            {showForm ? "Cancel Ride Post" : "Post a Ride"}
          </button>
        </div>
      )}

      {showForm && !isRideActive && (
        <div className="profile-box ride-form-box">
          <form onSubmit={handleFormSubmit} className="ride-form space-y-3">
            <input type="text" name="pickupPoint" placeholder="Pickup Point" className="form-input" value={formData.pickupPoint} onChange={handleChange} required />
            <input type="text" name="destination" placeholder="Destination" className="form-input" value={formData.destination} onChange={handleChange} required />
            <input type="text" name="vehicleType" placeholder="Vehicle Type" className="form-input" value={formData.vehicleType} onChange={handleChange} />
            <input type="number" name="availableSeats" placeholder="Available Seats" className="form-input" value={formData.availableSeats} onChange={handleChange} required />
            <input type="datetime-local" name="rideTime" className="form-input" value={formData.rideTime} onChange={handleChange} required />
            <textarea name="notes" placeholder="Additional Notes (optional)" className="form-input" value={formData.notes} onChange={handleChange} />
            <div className="form-buttons">
              <button type="submit" className="post-ride-btn">Submit Ride</button>
              <button type="button" onClick={handleCancel} className="cancel-btn">Cancel Ride Post</button>
            </div>
          </form>
        </div>
      )}

      <footer className="footer">© 2025 Student Convenience Manager</footer>
    </div>
  );
};

export default DriverPage;