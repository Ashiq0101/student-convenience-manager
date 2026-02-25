import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const faqData = [
  { question: "How does the ride-sharing feature work?", answer: "You can book a ride by selecting available seats posted by other students. You can also offer a ride if you have extra seats in your vehicle." },
  { question: "Can I cancel a booked ride?", answer: "Yes, you can cancel a ride before the pickup time. Refund policies depend on the driver’s cancellation terms." },
  { question: "How can I find affordable housing?", answer: "Our platform lists verified housing options from students and local landlords. You can filter results based on price, location, and amenities." },
  { question: "Are meal options available on campus?", answer: "Yes, you can browse meal plans from different vendors, including vegetarian and halal options. You can also pre-order your meals." },
  { question: "How do I update my profile information?", answer: "Go to the 'Profile' section and click 'Edit Profile' to update your name, email, and other details." },
  { question: "Can I receive notifications for new ride listings?", answer: "Yes, enable notifications in your account settings to get updates when new rides are available." },
];

const FaqPage = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="faq-container">
      <h2>Frequently Asked Questions</h2>
      <p>Find answers to your questions about housing, transport, meals, and more.</p>

      <div className="faq-list">
        {faqData.map((faq, index) => (
          <div key={index} className="faq-item">
            <button className="faq-question" onClick={() => toggleFaq(index)}>
              {faq.question}
              <span>{openIndex === index ? "−" : "+"}</span>
            </button>
            {openIndex === index && <p className="faq-answer">{faq.answer}</p>}
          </div>
        ))}
      </div>

      {/* ✅ Updated Button - Now Goes to Profile Instead of Home */}
      <div className="back-to-profile">
        <Link to="/profile" className="back-btn">Go Back to Profile</Link>
      </div>
    </div>
  );
};

export default FaqPage;
