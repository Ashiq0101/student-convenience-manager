import React, { useState } from "react";
import { FaMapMarkerAlt, FaPhone, FaEnvelope } from "react-icons/fa";
import { Link } from "react-router-dom";

const Support = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Your message has been submitted! We'll get back to you soon.");
    setFormData({ name: "", email: "", message: "" }); // Reset form after submission
  };

  return (
    <div className="support-container">
      <div className="support-content">
        {/* ✅ Left Section: Contact Details */}
        <div className="contact-info">
          <h1>Contact Us</h1>
          <p>If you have any queries or need assistance, feel free to contact us.</p>

          <div className="contact-item">
            <FaMapMarkerAlt className="icon" />
            <div>
              <h3>Address</h3>
              <p>123 Student Hub, University Road, New York, USA</p>
            </div>
          </div>

          <div className="contact-item">
            <FaPhone className="icon" />
            <div>
              <h3>Phone</h3>
              <p>+1 234 567 890</p>
              <p>+1 987 654 321</p>
            </div>
          </div>

          <div className="contact-item">
            <FaEnvelope className="icon" />
            <div>
              <h3>Email</h3>
              <p>support@studentmanager.com</p>
            </div>
          </div>
        </div>

        {/* ✅ Right Section: Contact Form */}
        <div className="contact-form">
          <h2>Send Message</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <textarea
              name="message"
              placeholder="Type your message..."
              value={formData.message}
              onChange={handleChange}
              required
            />
            <button type="submit" className="submit-btn">Send</button>
          </form>
        </div>
      </div>

      {/* ✅ Back to Profile Button */}
      <div className="back-to-profile">
        <Link to="/profile" className="back-btn">Go Back to Profile</Link>
      </div>
    </div>
  );
};

export default Support;
