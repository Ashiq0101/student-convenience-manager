import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrash, FaPlus, FaUsers } from "react-icons/fa";

const OutletPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [outlet, setOutlet] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [subscribersViewItem, setSubscribersViewItem] = useState(null);
  const [subscriberDetails, setSubscriberDetails] = useState([]);
  const [newItem, setNewItem] = useState({ foodName: "", foodDescription: "", foodPrice: "" });
  const [updateInfo, setUpdateInfo] = useState({ outletAddress: "", foodPriceRange: "" });

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const profileRes = await fetch("http://localhost:5000/api/profile/me", {
          headers: { Authorization: token },
        });
        const profileData = await profileRes.json();
        setUser(profileData);

        const outletRes = await fetch("http://localhost:5000/api/outlets/me", {
          headers: { Authorization: token },
        });
        const outletData = await outletRes.json();
        setOutlet(outletData);
        setUpdateInfo({
          outletAddress: outletData.outletAddress || "",
          foodPriceRange: outletData.foodPriceRange || "",
        });

        const menuRes = await fetch(`http://localhost:5000/api/menus/${outletData._id}`, {
          headers: { Authorization: token },
        });
        const menuData = await menuRes.json();
        setMenuItems(menuData);
      } catch (err) {
        console.error("Error fetching data:", err);
        navigate("/");
      }
    };

    fetchData();
  }, [navigate]);

  const handleUpdateOutlet = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/outlets/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: token },
        body: JSON.stringify(updateInfo),
      });

      if (res.ok) {
        alert("Outlet info updated successfully!");
      } else {
        const errorData = await res.json();
        alert(`Failed to update: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Error updating outlet:", err);
      alert("An error occurred while updating outlet.");
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/menus/add", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: token },
        body: JSON.stringify({ ...newItem, outletId: outlet._id }),
      });

      if (res.ok) {
        const menuRes = await fetch(`http://localhost:5000/api/menus/${outlet._id}`, {
          headers: { Authorization: token },
        });
        const menuData = await menuRes.json();
        setMenuItems(menuData);
        setNewItem({ foodName: "", foodDescription: "", foodPrice: "" });
      } else {
        const errorData = await res.json();
        alert(`Failed to add menu item: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Error adding menu item:", err);
    }
  };

  const handleDeleteMenuItem = async (id) => {
    const token = localStorage.getItem("token");
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      await fetch(`http://localhost:5000/api/menus/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });

      const updatedMenu = menuItems.filter(item => item._id !== id);
      setMenuItems(updatedMenu);
    } catch (err) {
      console.error("Error deleting menu item:", err);
    }
  };

  const handleViewSubscribers = async (itemId) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/outlets/subscribers/${itemId}`, {
        headers: { Authorization: token },
      });
      const data = await res.json();
      setSubscriberDetails(data);
      setSubscribersViewItem({ _id: itemId });
    } catch (err) {
      console.error("Failed to fetch subscribers:", err);
    }
  };

  return (
    <div className="profile-container">
      <div className="homepage-container">
        <div className="outlet-main-box">
          <h2>🏪 Manage Your Outlet</h2>

          {outlet && (
            <div className="outlet-profile-box">
              <div className="outlet-logo-wrapper">
                <img src={`http://localhost:5000${outlet.logoImage}`} alt="Logo" className="outlet-logo-image" />
              </div>
              <h3 className="outlet-name">{outlet.vendorName}</h3>
              <p className="outlet-contact">📞 {outlet.vendorPhoneNumber}</p>
            </div>
          )}

          <form onSubmit={handleUpdateOutlet}>
            <h3>Edit Outlet Info</h3>
            <input
              type="text"
              placeholder="Outlet Address"
              value={updateInfo.outletAddress}
              onChange={(e) => setUpdateInfo({ ...updateInfo, outletAddress: e.target.value })}
            />
            <input
              type="text"
              placeholder="Food Price Range (e.g., 150-350 BDT)"
              value={updateInfo.foodPriceRange}
              onChange={(e) => setUpdateInfo({ ...updateInfo, foodPriceRange: e.target.value })}
            />
            <button type="submit">Update Info</button>
          </form>

          <h3>🍽️ Meal Plans</h3>

          {/* ✅ Add Meal Plan Section Restored */}
          <form onSubmit={handleAddMenuItem} className="menu-form">
            <input
              type="text"
              placeholder="Meal Name"
              value={newItem.foodName}
              onChange={(e) => setNewItem({ ...newItem, foodName: e.target.value })}
            />
            <input
              type="text"
              placeholder="Description"
              value={newItem.foodDescription}
              onChange={(e) => setNewItem({ ...newItem, foodDescription: e.target.value })}
            />
            <input
              type="number"
              placeholder="Price (BDT)"
              value={newItem.foodPrice}
              onChange={(e) => setNewItem({ ...newItem, foodPrice: e.target.value })}
            />
            <button type="submit"><FaPlus /> Add Meal Plan</button>
          </form>

          <div className="menu-table">
            {menuItems.length === 0 ? (
              <p>No meal plans yet. Add some!</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Meal Name</th>
                    <th>Description</th>
                    <th>Price (BDT)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map(item => (
                    <tr key={item._id}>
                      <td>{item.foodName}</td>
                      <td>{item.foodDescription}</td>
                      <td>{item.foodPrice}</td>
                      <td>
                        <button className="edit-btn" onClick={() => setEditingItem(item)}><FaEdit /></button>
                        <button className="delete-btn" onClick={() => handleDeleteMenuItem(item._id)}><FaTrash /></button>
                        <button className="view-btn" onClick={() => handleViewSubscribers(item._id)}><FaUsers /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {subscribersViewItem && (
            <div className="modal-overlay" onClick={() => setSubscribersViewItem(null)}>
              <div className="modal-box subscribers-modal" onClick={(e) => e.stopPropagation()}>
                <h3>👥 Subscribed Users</h3>
                {subscriberDetails.length === 0 ? (
                  <p>No one has subscribed yet.</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Photo</th>
                        <th>Name</th>
                        <th>Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscriberDetails.map((sub, index) => (
                        <tr key={index}>
                          <td><img src={`http://localhost:5000${sub.photo}`} alt="" /></td>
                          <td>{sub.name}</td>
                          <td>{sub.phoneNumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                <button type="button" onClick={() => setSubscribersViewItem(null)}>Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutletPage;