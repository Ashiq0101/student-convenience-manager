import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaMinus } from "react-icons/fa";

const CustomerPage = () => {
  const [customer, setCustomer] = useState(null);
  const [allMeals, setAllMeals] = useState([]);
  const [displayMeals, setDisplayMeals] = useState([]);
  const [subscribedView, setSubscribedView] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCustomer = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/customer/me", {
          headers: { Authorization: token },
        });

        if (res.ok) {
          const data = await res.json();
          setCustomer(data);
        } else {
          navigate("/");
        }
      } catch (err) {
        console.error("Error loading customer profile:", err);
        navigate("/");
      }
    };

    fetchCustomer();
  }, [navigate]);

  const fetchMealPlans = async (showSubscribed) => {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/customer/meals", {
        headers: { Authorization: token },
      });

      if (res.ok) {
        const data = await res.json();
        setAllMeals(data);
        setSubscribedView(showSubscribed);

        const filtered = data.filter(item =>
          showSubscribed
            ? item.subscribers.includes(customer.user)
            : !item.subscribers.includes(customer.user)
        );
        setDisplayMeals(filtered);
      } else {
        alert("Failed to load meal plans.");
      }
    } catch (err) {
      console.error("Error fetching meals:", err);
    }
  };

  const handleSubscribe = async (mealId) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/customer/subscribe/${mealId}`, {
        method: "POST",
        headers: { Authorization: token },
      });

      if (res.ok) {
        alert("Successfully subscribed!");
        fetchMealPlans(false);
      } else {
        const err = await res.json();
        alert(`Failed to subscribe: ${err.error}`);
      }
    } catch (err) {
      console.error("Subscription failed:", err);
    }
  };

  const handleUnsubscribe = async (mealId) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/customer/unsubscribe/${mealId}`, {
        method: "POST",
        headers: { Authorization: token },
      });

      if (res.ok) {
        alert("Unsubscribed successfully!");
        fetchMealPlans(true);
      } else {
        const err = await res.json();
        alert(`Failed to unsubscribe: ${err.error}`);
      }
    } catch (err) {
      console.error("Unsubscription failed:", err);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-content">
        <h2 className="hero-title">🍴 Customer Profile</h2>
        {customer ? (
          <>
            <div className="profile-pic">
              <img
                src={`http://localhost:5000${customer.photo}`}
                alt="Customer"
                className="profile-image"
              />
            </div>
            <p><strong>Name:</strong> {customer.name}</p>
            <p><strong>Email:</strong> {customer.email}</p>
            <p><strong>Phone:</strong> {customer.phoneNumber}</p>
            <p><strong>Registered On:</strong> {new Date(customer.createdAt).toLocaleString()}</p>

            <div className="button-wrapper">
              <button className="discussion-btn" onClick={() => fetchMealPlans(false)}>
                🍽️ Show Meal Plans
              </button>
              <button className="discussion-btn" onClick={() => fetchMealPlans(true)}>
                ✅ Show Subscribed Meals
              </button>
            </div>
          </>
        ) : (
          <p>Loading...</p>
        )}
      </div>

      {displayMeals.length > 0 && (
        <div className="menu-table" style={{ marginTop: "40px" }}>
          <h3 style={{ color: "#ffcc00" }}>
            {subscribedView ? "Your Subscribed Meal Plans" : "Available Meal Plans"}
          </h3>
          <table>
            <thead>
              <tr>
                <th>Meal Name</th>
                <th>Description</th>
                <th>Price (BDT)</th>
                <th>Outlet</th>
                <th>{subscribedView ? "Unsubscribe" : "Subscribe"}</th>
              </tr>
            </thead>
            <tbody>
              {displayMeals.map((item) => (
                <tr key={item._id}>
                  <td>{item.foodName}</td>
                  <td>{item.foodDescription || "—"}</td>
                  <td>{item.foodPrice}</td>
                  <td>{item.outlet?.vendorName || "N/A"}</td>
                  <td>
                    {subscribedView ? (
                      <button
                        className="meal-action-btn unsubscribe-btn"
                        onClick={() => handleUnsubscribe(item._id)}
                      >
                        <FaMinus />
                      </button>
                    ) : (
                      <button
                        className="meal-action-btn subscribe-btn"
                        onClick={() => handleSubscribe(item._id)}
                      >
                        <FaPlus />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CustomerPage;
