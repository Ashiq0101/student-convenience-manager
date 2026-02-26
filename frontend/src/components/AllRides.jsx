import { useEffect, useState } from "react";
import API from "../api";
const AllRides = () => {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    const fetchRides = async () => {
      try {
        const res = await fetch("${API}/api/driver/all-rides");
        if (res.ok) {
          const data = await res.json();
          setRides(data);
        } else {
          console.error("Error fetching rides");
        }
      } catch (err) {
        console.error("Error fetching rides:", err);
      }
    };

    fetchRides();
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-4 text-red-500">All Posted Rides</h2>
      {rides.length > 0 ? (
        rides.map((ride, index) => (
          <div key={index} className="mb-4 p-4 bg-gray-200 rounded shadow">
            <p><strong>Pickup:</strong> {ride.pickupPoint}</p>
            <p><strong>Destination:</strong> {ride.destination}</p>
            <p><strong>Vehicle:</strong> {ride.vehicleType}</p>
            <p><strong>Seats:</strong> {ride.availableSeats}</p>
            <p><strong>Time:</strong> {ride.rideTime}</p>
            <p><strong>Notes:</strong> {ride.notes || "N/A"}</p>
          </div>
        ))
      ) : (
        <p>No rides available.</p>
      )}
    </div>
  );
};

export default AllRides;
