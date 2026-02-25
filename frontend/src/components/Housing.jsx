// ✅ Final corrected Housing.jsx with missing owner form submit handler added
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaBell, FaHotel, FaHome } from "react-icons/fa";

const Housing = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [unseenNotifications, setUnseenNotifications] = useState(0);
  const [showOwnerForm, setShowOwnerForm] = useState(false);
  const [showRenterForm, setShowRenterForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    nidFile: null,
    selfFile: null,
  });
  const [existingLandlord, setExistingLandlord] = useState(null);
  const [existingRenter, setExistingRenter] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/profile/me", {
          headers: { Authorization: token },
        });

        const data = await res.json();
        setUser(data);

        if (data.notifications) {
          setUnseenNotifications(data.notifications.length);
        }

        const landlordRes = await fetch(
          `http://localhost:5000/api/landlord/check-landlord-request/${data._id}`,
          { headers: { Authorization: token } }
        );

        if (landlordRes.ok) {
          const landlordData = await landlordRes.json();
          setExistingLandlord(landlordData);
        } else {
          setExistingLandlord(null);
        }

        const renterRes = await fetch(
          `http://localhost:5000/api/renter/check-renter/${data._id}`,
          { headers: { Authorization: token } }
        );

        if (renterRes.ok) {
          const renterData = await renterRes.json();
          setExistingRenter(renterData);
        } else {
          setExistingRenter(null);
        }
      } catch (err) {
        console.error("Error fetching user or status:", err);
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

  const handleOwnerClick = () => {
    if (existingLandlord && existingLandlord.type === "housing") {
      if (existingLandlord.status === "approved") {
        navigate("/landlord-page");
      } else if (existingLandlord.status === "unverified") {
        alert("Your landlord verification request is still pending approval. Please wait.");
      } else if (existingLandlord.status === "rejected") {
        alert("Your landlord verification request was rejected. Please contact support.");
      }
    } else {
      setShowOwnerForm(true);
    }
  };

  const handleRenterClick = () => {
    if (existingRenter) {
      navigate("/renter-page");
    } else {
      setShowRenterForm(true);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e, fileType) => {
    if (fileType === "nid") {
      setFormData({ ...formData, nidFile: e.target.files[0] });
    } else if (fileType === "self") {
      setFormData({ ...formData, selfFile: e.target.files[0] });
    }
  };

  const handleRenterFormSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const form = new FormData();
    form.append("name", formData.name);
    form.append("email", formData.email);
    form.append("phoneNumber", formData.phoneNumber);
    form.append("nid", formData.nidFile);
    form.append("self", formData.selfFile);

    try {
      const res = await fetch("http://localhost:5000/api/renter/request-renter", {
        method: "POST",
        headers: { Authorization: token },
        body: form,
      });

      if (res.ok) {
        alert("Renter registration request submitted successfully!");
        setShowRenterForm(false);
        navigate("/housing");
      } else {
        const errorData = await res.json();
        alert(`Failed to submit request: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Error submitting renter request:", err);
      alert("An error occurred while sending your request.");
    }
  };

  const handleOwnerFormSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const form = new FormData();
    form.append("name", formData.name);
    form.append("email", formData.email);
    form.append("phoneNumber", formData.phoneNumber);
    form.append("nid", formData.nidFile);
    form.append("self", formData.selfFile);

    try {
      const res = await fetch("http://localhost:5000/api/landlord/request-landlord", {
        method: "POST",
        headers: { Authorization: token },
        body: form,
      });

      if (res.ok) {
        alert("Landlord verification request submitted successfully!");
        setShowOwnerForm(false);
        navigate("/housing");
      } else {
        const errorData = await res.json();
        alert(`Failed to submit request: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Error submitting landlord request:", err);
      alert("An error occurred while sending your request.");
    }
  };

  return (
    <div className="profile-container">
      <div className="homepage-container">
        <h2 className="hero-title">🏡 Housing Services</h2>
        <p className="hero-subtitle">
          Welcome {user?.name}, post your flats or find a home easily!
        </p>

        <div className="button-grid">
          <button className="feature-btn" onClick={handleOwnerClick}>
            <FaHome /> I'm an Owner
          </button>
          <button className="feature-btn" onClick={handleRenterClick}>
            <FaHotel /> I'm a Renter
          </button>
        </div>

        {showOwnerForm && (
          <div className="modal-overlay" onClick={() => setShowOwnerForm(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>🏠 Request Landlord Verification</h3>
              <p>Please upload your NID, a clear picture of yourself, and fill the required fields below.</p>

              <form className="edit-profile-form" onSubmit={handleOwnerFormSubmit}>
                <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleInputChange} />
                <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleInputChange} />
                <input type="text" name="phoneNumber" placeholder="Phone Number" value={formData.phoneNumber} onChange={handleInputChange} />
                <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileChange(e, "nid")} />
                <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileChange(e, "self")} />
                <button className="save-btn" type="submit">Submit Verification</button>
                <button className="cancel-btn" onClick={() => setShowOwnerForm(false)}>Cancel</button>
              </form>
            </div>
          </div>
        )}

        {showRenterForm && (
          <div className="modal-overlay" onClick={() => setShowRenterForm(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>🏠 Request Renter Registration</h3>
              <p>Please upload your NID, a clear picture of yourself, and fill the required fields below.</p>

              <form className="edit-profile-form" onSubmit={handleRenterFormSubmit}>
                <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleInputChange} />
                <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleInputChange} />
                <input type="text" name="phoneNumber" placeholder="Phone Number" value={formData.phoneNumber} onChange={handleInputChange} />
                <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileChange(e, "nid")} />
                <input type="file" accept="image/*,application/pdf" onChange={(e) => handleFileChange(e, "self")} />
                <button className="save-btn" type="submit">Submit Registration</button>
                <button className="cancel-btn" onClick={() => setShowRenterForm(false)}>Cancel</button>
              </form>
            </div>
          </div>
        )}
      </div>

      <footer className="footer">
        © 2025 Student Convenience Manager
      </footer>
    </div>
  );
};

export default Housing;