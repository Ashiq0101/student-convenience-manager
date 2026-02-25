import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaBell, FaHotel, FaCar, FaHome, FaUtensils, FaPlus, FaSearch } from "react-icons/fa";

const RideSharing = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [unseenNotifications, setUnseenNotifications] = useState(0);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showRiderForm, setShowRiderForm] = useState(false); // New state for rider form
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    licenseFile: null,
    selfFile: null,
    idCardFile: null, // New file for ID card
  });
  const [existingRequest, setExistingRequest] = useState(null); // Store existing request

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/profile/me", {
          headers: { Authorization: token },
        });

        const data = await res.json();

        if (!res.ok || data.class !== "student") {
          alert("🚫 Only students can access the ride sharing feature.");
          return navigate("/");
        }

        setUser(data);
        if (data.notifications) {
          setUnseenNotifications(data.notifications.length);
        }

        // Check if the user already has a request (driver request)
        const requestRes = await fetch(`http://localhost:5000/api/ride-sharing/check-request/${data._id}`, {
          headers: { Authorization: token },
        });

        if (requestRes.ok) {
          const requestData = await requestRes.json();
          setExistingRequest(requestData); // If request found, save it
        } else {
          setExistingRequest(null); // No request found, just keep it as null
        }
      } catch (err) {
        console.error("Error checking ride sharing access:", err);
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

  const handlePostRide = async () => {
    if (existingRequest) {
      if (existingRequest.type === "driver") { // ✅ Added type check
        if (existingRequest.status === "approved") {
          navigate("/driver-page"); // Redirect to the driver page if approved
        } else if (existingRequest.status === "unverified") {
          alert("Your request is pending approval.");
        } else if (existingRequest.status === "rejected") {
          alert("Your request was rejected.");
        }
      } else {
        setShowRequestModal(true); // If not a driver request, show the driver request form
      }
    }
  };

  // Handle "I'm a Rider" button click
  const handleRiderForm = async () => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/auth");

    try {
      const res = await fetch(`http://localhost:5000/api/ride-sharing/check-rider/${user._id}`, {
        headers: { Authorization: token },
      });

      if (res.ok) {
        // If the user is already a rider, redirect to RiderPage
        navigate("/rider-page");
      } else {
        // If the user is not a rider, show the form
        setShowRiderForm(true);
      }
    } catch (err) {
      console.error("Error checking if user is a rider:", err);
      setShowRiderForm(true); // Show the form if an error occurs (fallback)
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e, fileType) => {
    if (fileType === "license") {
      setFormData({ ...formData, licenseFile: e.target.files[0] });
    } else if (fileType === "self") {
      setFormData({ ...formData, selfFile: e.target.files[0] });
    } else if (fileType === "idCard") {
      setFormData({ ...formData, idCardFile: e.target.files[0] });
    }
  };

  const handleRequestSubmit = async (e, isDriver) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const form = new FormData();
    form.append("name", formData.name);
    form.append("email", formData.email);
    form.append("phoneNumber", formData.phoneNumber);
  
    // Check if the user is submitting a driver or rider request
    if (isDriver) {
      // For Driver: Append license and self file
      form.append("license", formData.licenseFile);
      form.append("self", formData.selfFile);
    } else {
      // For Rider: Append idCard and self file
      form.append("idCard", formData.idCardFile);
      form.append("self", formData.selfFile);
    }
  
    try {
      let res;
      if (isDriver) {
        // For Driver Request (Existing Flow)
        res = await fetch("http://localhost:5000/api/ride-sharing/request-driver", {
          method: "POST",
          headers: { Authorization: token },
          body: form,
        });
      } else {
        // For Rider Request (Immediate Registration)
        res = await fetch("http://localhost:5000/api/ride-sharing/request-rider", {
          method: "POST",
          headers: { Authorization: token },
          body: form,
        });
      }
  
      if (res.ok) {
        alert("Request sent successfully!");
        setShowRiderForm(false);
        setShowRequestModal(false);
  
        // After successful submission, re-fetch the request status for drivers
        if (isDriver) {
          const requestRes = await fetch(`http://localhost:5000/api/ride-sharing/check-request/${user._id}`, {
            headers: { Authorization: token },
          });
          if (requestRes.ok) {
            const requestData = await requestRes.json();
            setExistingRequest(requestData); // Update the state with the new request data
          }
        }
  
        // Automatically redirect the user to the Ride Sharing page after form submission
        navigate("/ride-sharing");
      } else {
        const errorData = await res.json();
        alert(`Failed to send request: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Error sending request:", err);
      alert("An error occurred while sending your request.");
    }
  };
  

  return (
    <div className="profile-container">


      {/* ✅ Main Section */}
      <div className="homepage-container">
        <h2 className="hero-title">🚗 Ride Sharing</h2>
        <p className="hero-subtitle">
          Welcome {user?.name}, post or find student rides easily!
        </p>

        {/* ✅ Ride Sharing Actions */}
        <div className="button-grid">
          <button className="feature-btn" onClick={handlePostRide}>
            <FaPlus /> I'm a Driver
          </button>
          <button className="feature-btn" onClick={handleRiderForm}>
            <FaSearch /> I'm a Rider
          </button>
        </div>

{/* ✅ Modal to Request Driver Permission */}
{showRequestModal && (
  <div className="modal-overlay" onClick={() => setShowRequestModal(false)}>
    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
      <h3>🚘 Request Driver Permission</h3>
      <p>Please upload your driver's license, a clear picture of your face, and fill the required fields below.</p>

      <form className="edit-profile-form" onSubmit={(e) => handleRequestSubmit(e, true)}>
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleInputChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleInputChange}
        />
        <input
          type="text"
          name="phoneNumber"
          placeholder="Phone Number"
          value={formData.phoneNumber}
          onChange={handleInputChange}
        />
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => handleFileChange(e, "license")}
        />
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => handleFileChange(e, "self")}
        />
        <button className="save-btn" type="submit">Submit Registration</button>
        <button className="cancel-btn" onClick={() => setShowRequestModal(false)}>Cancel</button>
      </form>
    </div>
  </div>
)}

{/* ✅ Rider Form Modal */}
{showRiderForm && (
  <div className="modal-overlay" onClick={() => setShowRiderForm(false)}>
    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
      <h3>🚲 Rider Permission Request</h3>
      <p>Please fill in the details below to request permission as a rider.</p>

      <form className="edit-profile-form" onSubmit={(e) => handleRequestSubmit(e, false)}>
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleInputChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleInputChange}
        />
        <input
          type="text"
          name="phoneNumber"
          placeholder="Phone Number"
          value={formData.phoneNumber}
          onChange={handleInputChange}
        />
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => handleFileChange(e, "idCard")}
        />
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => handleFileChange(e, "self")}
        />
        <button className="save-btn" type="submit">Submit Registration</button>
        <button className="cancel-btn" onClick={() => setShowRiderForm(false)}>Cancel</button>
      </form>
    </div>
  </div>
  )}

        </div>

        {/* ✅ Footer */}
        <footer className="footer">
          © 2025 Student Convenience Manager
        </footer>
      </div>
    );
  };

export default RideSharing;
