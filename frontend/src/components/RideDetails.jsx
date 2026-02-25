import { useLocation, useNavigate } from "react-router-dom";

const RideDetails = () => {
  const { state } = useLocation();
  const ride = state?.ride;
  const navigate = useNavigate();

  if (!ride) {
    return (
      <div className="p-6 text-center">
        <p>No ride data submitted.</p>
        <button onClick={() => navigate("/driver-page")} className="mt-4 px-4 py-2 bg-red-600 text-white rounded">Back to Driver Page</button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow mt-6">
      <h2 className="text-2xl font-bold mb-4 text-red-600">Your Submitted Ride</h2>
      <p><strong>Pickup Point:</strong> {ride.pickupPoint}</p>
      <p><strong>Destination:</strong> {ride.destination}</p>
      <p><strong>Vehicle Type:</strong> {ride.vehicleType}</p>
      <p><strong>Available Seats:</strong> {ride.availableSeats}</p>
      <p><strong>Ride Time:</strong> {ride.rideTime}</p>
      <p><strong>Notes:</strong> {ride.notes || "N/A"}</p>
      <button onClick={() => navigate("/driver-page")} className="mt-4 px-4 py-2 bg-red-600 text-white rounded">Back</button>
    </div>
  );
};

export default RideDetails;
