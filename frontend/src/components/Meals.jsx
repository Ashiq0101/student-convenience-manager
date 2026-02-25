import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaBell, FaUtensils, FaHome, FaStore, FaShoppingBag } from "react-icons/fa";

const Meals = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [unseenNotifications, setUnseenNotifications] = useState(0);
  const [showVendorForm, setShowVendorForm] = useState(false);
  const [showSellerForm, setShowSellerForm] = useState(false);
  const [existingVendorRequest, setExistingVendorRequest] = useState(null);

  const [formData, setFormData] = useState({
    vendorName: "",
    vendorEmail: "",
    vendorPhone: "",
    vendorLogo: null,
    sellerName: "",
    sellerEmail: "",
    sellerPhone: "",
    sellerPhoto: null,
  });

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

  const handleVendorClick = async () => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/auth");

    try {
      const res = await fetch(`http://localhost:5000/api/meals/check-vendor/${user._id}`, {
        headers: { Authorization: token },
      });

      if (res.ok) {
        const requestData = await res.json();
        setExistingVendorRequest(requestData);

        if (requestData.status === "approved") {
          navigate("/outlet-page");
        } else if (requestData.status === "unverified") {
          alert("Your vendor request is pending approval.");
        } else if (requestData.status === "rejected") {
          alert("Your vendor request was rejected.");
        }
      } else {
        setShowVendorForm(true);
        setShowSellerForm(false);
      }
    } catch (err) {
      console.error("Error checking vendor request:", err);
      setShowVendorForm(true);
    }
  };

  const handleSellerClick = async () => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/auth");

    try {
      const res = await fetch(`http://localhost:5000/api/meals/check-customer/${user._id}`, {
        headers: { Authorization: token },
      });

      if (res.ok) {
        navigate("/customer-page");
      } else {
        setShowSellerForm(true);
        setShowVendorForm(false);
      }
    } catch (err) {
      console.error("Error checking customer status:", err);
      alert("Something went wrong while checking your customer status.");
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e, fileType) => {
    if (fileType === "vendorLogo") {
      setFormData({ ...formData, vendorLogo: e.target.files[0] });
    } else if (fileType === "sellerPhoto") {
      setFormData({ ...formData, sellerPhoto: e.target.files[0] });
    }
  };

  const handleFormSubmit = async (e, isVendor) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const form = new FormData();

    if (isVendor) {
      form.append("name", formData.vendorName);
      form.append("email", formData.vendorEmail);
      form.append("phoneNumber", formData.vendorPhone);
      form.append("vendorLogo", formData.vendorLogo);

      try {
        const res = await fetch("http://localhost:5000/api/meals/request-vendor", {
          method: "POST",
          headers: { Authorization: token },
          body: form,
        });

        if (res.ok) {
          alert("Vendor request submitted successfully!");
          setShowVendorForm(false);
          navigate("/meals");
        } else {
          const errorData = await res.json();
          alert(`Failed to submit vendor request: ${errorData.error}`);
        }
      } catch (err) {
        console.error("Error submitting vendor form:", err);
        alert("An error occurred while submitting vendor request.");
      }
    } else {
      form.append("name", formData.sellerName);
      form.append("email", formData.sellerEmail);
      form.append("phoneNumber", formData.sellerPhone);
      form.append("photo", formData.sellerPhoto);

      try {
        const res = await fetch("http://localhost:5000/api/meals/customer", {
          method: "POST",
          headers: { Authorization: token },
          body: form,
        });

        if (res.ok) {
          alert("Customer registered successfully!");
          setShowSellerForm(false);
          navigate("/meals");
        } else {
          const errorData = await res.json();
          alert(`Failed to submit customer registration: ${errorData.error}`);
        }
      } catch (err) {
        console.error("Error submitting customer form:", err);
        alert("An error occurred while submitting customer form.");
      }
    }
  };

  return (
    <div className="profile-container">
      <div className="homepage-container">
        <h2 className="hero-title">🍽️ Meals Services</h2>
        <p className="hero-subtitle">
          Welcome {user?.name}, select your role in the meals service platform.
        </p>

        <div className="button-grid">
          <button className="feature-btn" onClick={handleVendorClick}>
            <FaStore /> I'm a Vendor
          </button>
          <button className="feature-btn" onClick={handleSellerClick}>
            <FaShoppingBag /> I'm a Customer
          </button>
        </div>

        {showVendorForm && (
          <div className="modal-overlay" onClick={() => setShowVendorForm(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>🍽️ Vendor Registration</h3>
              <form className="edit-profile-form" onSubmit={(e) => handleFormSubmit(e, true)}>
                <input
                  type="text"
                  name="vendorName"
                  placeholder="Vendor Name"
                  value={formData.vendorName}
                  onChange={handleInputChange}
                />
                <input
                  type="email"
                  name="vendorEmail"
                  placeholder="Vendor Email"
                  value={formData.vendorEmail}
                  onChange={handleInputChange}
                />
                <input
                  type="text"
                  name="vendorPhone"
                  placeholder="Vendor Mobile Number"
                  value={formData.vendorPhone}
                  onChange={handleInputChange}
                />
                <label>Upload Logo Image:</label>
                <input
                  type="file"
                  accept="image/*"
                  name="vendorLogo"
                  onChange={(e) => handleFileChange(e, "vendorLogo")}
                />
                <button className="save-btn" type="submit">Submit Vendor Request</button>
                <button className="cancel-btn" onClick={() => setShowVendorForm(false)}>Cancel</button>
              </form>
            </div>
          </div>
        )}

        {showSellerForm && (
          <div className="modal-overlay" onClick={() => setShowSellerForm(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>🍴 Customer Registration</h3>
              <form className="edit-profile-form" onSubmit={(e) => handleFormSubmit(e, false)}>
                <input
                  type="text"
                  name="sellerName"
                  placeholder="Your Name"
                  value={formData.sellerName}
                  onChange={handleInputChange}
                />
                <input
                  type="email"
                  name="sellerEmail"
                  placeholder="Your Email"
                  value={formData.sellerEmail}
                  onChange={handleInputChange}
                />
                <input
                  type="text"
                  name="sellerPhone"
                  placeholder="Your Mobile Number"
                  value={formData.sellerPhone}
                  onChange={handleInputChange}
                />
                <label>Upload Your Photo:</label>
                <input
                  type="file"
                  accept="image/*"
                  name="sellerPhoto"
                  onChange={(e) => handleFileChange(e, "sellerPhoto")}
                />
                <button className="save-btn" type="submit">Submit Customer Registration</button>
                <button className="cancel-btn" onClick={() => setShowSellerForm(false)}>Cancel</button>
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

export default Meals;
