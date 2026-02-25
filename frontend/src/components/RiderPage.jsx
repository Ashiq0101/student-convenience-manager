import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import '../global.css'; // Add this line to import global styles

const RiderPage = () => {
  const [rider, setRider] = useState(null);
  const [pickupPoint, setPickupPoint] = useState(""); // State for Pickup Point search
  const [destination, setDestination] = useState(""); // State for Destination search
  const [rides, setRides] = useState([]); // All rides
  const [filteredRides, setFilteredRides] = useState([]); // Filtered rides based on search
  const [showSearch, setShowSearch] = useState(false); // To toggle search bar and table visibility
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRider = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/rider/profile", {
          headers: { Authorization: token },
        });

        if (res.ok) {
          const data = await res.json();
          setRider(data);
        } else {
          alert("Error fetching rider profile");
        }
      } catch (error) {
        console.error("Error fetching rider profile:", error);
      }
    };

    fetchRider();
  }, [navigate]);

  // Fetch all rides with complete_status: false
  const fetchRides = async () => {
    const res = await fetch("http://localhost:5000/api/rides/search?complete_status=false");
    const data = await res.json();
    if (Array.isArray(data)) {
      setRides(data);
      setFilteredRides(data); // Initially, display all rides
    } else {
      setRides([]);
      setFilteredRides([]); // Ensure empty state if data is not an array
    }
  };

  useEffect(() => {
    fetchRides();
  }, []);

  // Handle Search for Pickup Point (with dependent logic)
  const handleSearchPickup = (e) => {
    const searchTerm = e.target.value;
    setPickupPoint(searchTerm);

    let result = rides;

    // Apply both filters if both fields are filled
    if (searchTerm && destination) {
      result = rides.filter(
        (ride) =>
          ride.pickupPoint.toLowerCase().includes(searchTerm.toLowerCase()) &&
          ride.destination.toLowerCase().includes(destination.toLowerCase())
      );
    } else if (searchTerm) {
      // Only apply pickupPoint filter if destination is empty
      result = rides.filter((ride) =>
        ride.pickupPoint.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else if (destination) {
      // Only apply destination filter if pickupPoint is empty
      result = rides.filter((ride) =>
        ride.destination.toLowerCase().includes(destination.toLowerCase())
      );
    }

    setFilteredRides(result);
  };

  // Handle Search for Destination (with dependent logic)
  const handleSearchDestination = (e) => {
    const searchTerm = e.target.value;
    setDestination(searchTerm);

    let result = rides;

    // Apply both filters if both fields are filled
    if (pickupPoint && searchTerm) {
      result = rides.filter(
        (ride) =>
          ride.pickupPoint.toLowerCase().includes(pickupPoint.toLowerCase()) &&
          ride.destination.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else if (searchTerm) {
      // Only apply destination filter if pickupPoint is empty
      result = rides.filter((ride) =>
        ride.destination.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else if (pickupPoint) {
      // Only apply pickupPoint filter if destination is empty
      result = rides.filter((ride) =>
        ride.pickupPoint.toLowerCase().includes(pickupPoint.toLowerCase())
      );
    }

    setFilteredRides(result);
  };

  // Book a seat on a ride
  const handleBookSeat = async (rideId) => {
    const userName = rider.name;
    const res = await fetch(`http://localhost:5000/api/rides/book/${rideId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userName }),
    });

    if (res.ok) {
      const updatedRide = await res.json();
      setFilteredRides(filteredRides.map((ride) => (ride._id === rideId ? updatedRide.ride : ride)));
    } else {
      alert("Error booking the seat");
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.replace("/auth");
  };

  if (!rider) return <div>Loading...</div>;

  return (
    <div className="driver-page-container">
      {/* Header */}
      <div className="profile-header">
        <h2 className="profile-heading">Rider Profile</h2>
        <button onClick={handleBack} className="back-btn">
          <FaArrowLeft /> Back
        </button>
      </div>

      {/* Rider Info */}
      <div className="profile-box">
        <div className="profile-pic">
          <img
            src={`http://localhost:5000${rider.selfPicture}`}
            alt="Self"
            className="profile-image"
          />
        </div>

        <div className="driver-info">
          <h3 className="driver-name">{rider.name}</h3>
          <p><strong>Email:</strong> {rider.email}</p>
          <p><strong>Phone Number:</strong> {rider.phoneNumber}</p>
          <h3>ID Card</h3>
          <img
            src={`http://localhost:5000${rider.idCardPicture}`}
            alt="ID Card"
            className="license-image"
          />
        </div>
      </div>

      {/* Find Ride Button */}
      <div className="profile-box post-ride-box">
        <button
          className="post-ride-btn"
          onClick={() => setShowSearch(!showSearch)} // Toggle search bar visibility
        >
          Find a Ride
        </button>
      </div>

      {/* Search Bar and Table (only shown when Find a Ride is clicked) */}
      {showSearch && (
        <div>
          {/* Search Bar */}
          <div className="search-bar-container">
            {/* Pickup Point Search Bar */}
            <input
              type="text"
              placeholder="Search Pickup Point"
              value={pickupPoint}
              onChange={handleSearchPickup}
              className="search-bar"
            />

            {/* Destination Search Bar */}
            <input
              type="text"
              placeholder="Search Destination"
              value={destination}
              onChange={handleSearchDestination}
              className="search-bar"
            />
          </div>

          {/* Ride Table */}
          <div className="ride-table-container">
            <table className="ride-table">
              <thead>
                <tr>
                  <th>Pickup Point</th>
                  <th>Destination</th>
                  <th>Vehicle Type</th>
                  <th>Available Seats</th>
                  <th>Ride Time</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRides.length === 0 ? (
                  <tr>
                    <td colSpan="7">No rides found</td>
                  </tr>
                ) : (
                  filteredRides.map((ride) => (
                    <tr key={ride._id}>
                      <td>{ride.pickupPoint}</td>
                      <td>{ride.destination}</td>
                      <td>{ride.vehicleType}</td>
                      <td>{ride.availableSeats}</td>
                      <td>{ride.rideTime}</td>
                      <td>{ride.notes}</td>
                      <td>
                        {ride.availableSeats > 0 ? (
                          <button onClick={() => handleBookSeat(ride._id)}>
                            Book a Seat
                          </button>
                        ) : (
                          <span>Full</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">© 2025 Student Convenience Manager</footer>
    </div>
  );
};

export default RiderPage;
