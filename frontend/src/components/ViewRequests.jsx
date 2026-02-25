import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const ViewRequests = () => {
  const [requests, setRequests] = useState([]);
  const [user, setUser] = useState(null);
  const [requestDetails, setRequestDetails] = useState(null); // To store detailed info
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRequests = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/auth");

      try {
        const res = await fetch("http://localhost:5000/api/admin/requests", {
          headers: { Authorization: token },
        });

        const data = await res.json();
        setRequests(data);
        const userData = await fetchUserData(token);
        setUser(userData);  // Optional: you can still keep the user data for displaying the name or anything else
      } catch (error) {
        console.error("Error fetching requests:", error);
      }
    };

    const fetchUserData = async (token) => {
      try {
        const res = await fetch("http://localhost:5000/api/profile/me", {
          headers: { Authorization: token },
        });
        return await res.json();
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchRequests();
  }, [navigate]);

  const handleApproveRequest = async (id) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/admin/approve-request/${id}`, {
        method: "PATCH",
        headers: {
          Authorization: token,
        },
      });
      if (res.ok) {
        // Update the request status without removing the request
        setRequests((prevRequests) =>
          prevRequests.map((request) =>
            request._id === id ? { ...request, status: "approved" } : request
          )
        );
        alert("Request approved");
      } else {
        alert("Failed to approve request");
      }
    } catch (err) {
      console.error("Error approving request:", err);
    }
  };

  const handleRejectRequest = async (id) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/admin/reject-request/${id}`, {
        method: "PATCH",
        headers: {
          Authorization: token,
        },
      });
      if (res.ok) {
        // Update the request status without removing the request
        setRequests((prevRequests) =>
          prevRequests.map((request) =>
            request._id === id ? { ...request, status: "rejected" } : request
          )
        );
        alert("Request rejected");
      } else {
        alert("Failed to reject request");
      }
    } catch (err) {
      console.error("Error rejecting request:", err);
    }
  };

  // Show detailed information of the request in a modal
  const showRequestDetails = (requestId) => {
    const request = requests.find((r) => r._id === requestId);
    setRequestDetails(request);
  };

  return (
    <div className="manage-requests-container">
      <h2>Manage Requests</h2>
      <table className="requests-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Request Type</th>
            <th>Status</th>
            <th>Actions</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request._id}>
              <td>{request.name}</td>
              <td>{request.type}</td>
              <td>{request.status}</td>
              <td>
                <button onClick={() => handleApproveRequest(request._id)}>Approve</button>
                <button onClick={() => handleRejectRequest(request._id)}>Reject</button>
              </td>
              <td>
                <button onClick={() => showRequestDetails(request._id)}>View Details</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal to display request details */}
      {requestDetails && (
        <div className="request-details-modal">
          <h3>Request Details</h3>
          <p><strong>User Name (System):</strong> {requestDetails.user.name}</p>
          <p><strong>Email (System):</strong> {requestDetails.user.email}</p>
          <p><strong>Full Name (Provided):</strong> {requestDetails.name}</p>
          <p><strong>Email (Provided):</strong> {requestDetails.email}</p>
          <p><strong>Phone Number:</strong> {requestDetails.phoneNumber}</p>
          <p><strong>Request Type:</strong> {requestDetails.type}</p>
          <p><strong>Status:</strong> {requestDetails.status}</p>
          <p><strong>Provided Images:</strong></p>
          {requestDetails.documents.map((doc, index) => (
            <div key={index}>
              <img src={`http://localhost:5000${doc}`} alt={`Driver's License ${index + 1}`} width="200px" />
            </div>
          ))}
          {requestDetails.selfPicture && (
            <div>
              <img src={`http://localhost:5000${requestDetails.selfPicture}`} alt="Self Picture" width="200px" />
            </div>
          )}
          <button onClick={() => setRequestDetails(null)}>Close</button>
        </div>
      )}

      {/* Back Button to Profile */}
      <Link to="/profile" className="back-btn">
        Back to Profile
      </Link>

      <footer className="footer">
        © 2025 Student Convenience Manager
      </footer>
    </div>
  );
};

export default ViewRequests;
