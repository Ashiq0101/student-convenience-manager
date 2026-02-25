import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye } from "react-icons/fa";

const RenterPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [renter, setRenter] = useState(null);
  const [flats, setFlats] = useState([]);  // State to store flats
  const [loading, setLoading] = useState(true);
  const [selectedFlat, setSelectedFlat] = useState(null); // State for selected flat details

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        // Fetch user profile
        const profileRes = await fetch("http://localhost:5000/api/profile/me", {
          headers: { Authorization: token },
        });
        const profileData = await profileRes.json();
        setUser(profileData);

        // Fetch renter profile based on userId
        const renterRes = await fetch("http://localhost:5000/api/renter/profile/me", {
          headers: { Authorization: token },
        });
        const renterData = await renterRes.json();
        setRenter(renterData);
      } catch (err) {
        console.error("Error fetching data:", err);
        navigate("/auth");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const showFlats = async () => {
    const token = localStorage.getItem("token");
    try {
      const flatsRes = await fetch("http://localhost:5000/api/renter/available-flats", {
        headers: { Authorization: token },
      });
      const flatsData = await flatsRes.json();
      setFlats(flatsData);  // Set the fetched flats data into state
    } catch (err) {
      console.error("Error fetching flats:", err);
    }
  };

  const showFlatDetails = (flat) => {
    setSelectedFlat(flat);  // Set the selected flat to display its details
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="renter-profile-container">
      <h2>🏠 Renter Profile</h2>

      {/* Renter Profile Information */}
      <div className="renter-profile-box">
        {/* Profile Picture */}
        <div className="profile-pic">
          {renter?.selfPicture ? (
            <img
              src={`http://localhost:5000${renter.selfPicture}`}
              alt="Self Picture"
              className="profile-image"
            />
          ) : (
            <div className="profile-placeholder">No Picture</div>
          )}
        </div>

        {/* Name, Email, and Phone */}
        <div className="profile-info">
          <h3>{renter?.name}</h3>
          <p><strong>Email:</strong> {renter?.email}</p>
          <p><strong>Phone:</strong> {renter?.phoneNumber}</p>
        </div>
      </div>

      {/* Show Flats Button */}
      <div className="show-flats-button">
        <button onClick={showFlats}>
          <FaEye /> Show Flats
        </button>
      </div>

      {/* Flats Table */}
      {flats.length > 0 && (
        <div className="flats-table-container">
          <h3>Available Flats:</h3>
          <table className="flats-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Rent (BDT)</th>
                <th>Address</th>
                <th>Rooms</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {flats.map(flat => (
                <tr key={flat._id}>
                  <td>{flat.title}</td>
                  <td>{flat.rentAmount}</td>
                  <td>{flat.address}</td>
                  <td>{flat.numberOfRooms}</td>
                  <td>
                    <button className="view-btn" onClick={() => showFlatDetails(flat)}>
                      <FaEye /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Selected Flat Details */}
      {selectedFlat && (
        <div className="flat-details">
          <h4>Flat Details</h4>
          <p><strong>Description:</strong> {selectedFlat.description}</p>
          <p><strong>Available From:</strong> {new Date(selectedFlat.availableFrom).toLocaleDateString()}</p>
          <p><strong>Address:</strong> {selectedFlat.address}</p>
          <p><strong>Number of Rooms:</strong> {selectedFlat.numberOfRooms}</p>
        </div>
      )}
    </div>
  );
};

export default RenterPage;
