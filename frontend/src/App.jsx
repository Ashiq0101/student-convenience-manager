import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Layout from "./components/Layout"; // ✅ Import Layout
import Auth from "./components/Auth";
import HomePage from "./components/HomePage";
import Profile from "./components/Profile";
import Notifications from "./components/Notifications";
import FaqPage from "./components/FaqPage";
import Support from "./components/Support";
import DiscussionForum from "./components/DiscussionForum";
import ManageUsers from "./components/ManageUsers";
import RideSharing from "./components/RideSharing";
import ViewRequests from "./components/ViewRequests";
import DriverPage from "./components/DriverPage";
import RiderPage from "./components/RiderPage";
import RideDetails from "./components/RideDetails";
import AllRides from "./components/AllRides";
import Housing from "./components/Housing";
import LandlordPage from "./components/LandlordPage";
import Meals from "./components/Meals";
import OutletPage from "./components/OutletPage";
import RenterPage from "./components/RenterPage";
import CustomerPage from "./components/CustomerPage"; // adjust path as needed
import Transport from "./components/Transport";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  return (
    <Router>
      <Routes>
        {/* 🔥 Wrap protected pages inside Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={isAuthenticated ? <HomePage /> : <Navigate to="/auth" />} />
          <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/auth" />} />
          <Route path="/notifications" element={isAuthenticated ? <Notifications /> : <Navigate to="/auth" />} />
          <Route path="/faq" element={isAuthenticated ? <FaqPage /> : <Navigate to="/auth" />} />
          <Route path="/support" element={isAuthenticated ? <Support /> : <Navigate to="/auth" />} />
          <Route path="/discussion-forum" element={isAuthenticated ? <DiscussionForum /> : <Navigate to="/auth" />} />
          <Route path="/admin/manage-users" element={<ManageUsers />} />
          <Route path="/ride-sharing" element={<RideSharing />} />
          <Route path="/driver-page" element={<DriverPage />} />
          <Route path="/rider-page" element={<RiderPage />} />
          <Route path="/admin/view-requests" element={<ViewRequests />} />
          <Route path="/ride-details" element={<RideDetails />} />
          <Route path="/all-rides" element={<AllRides />} />
          <Route path="/housing" element={isAuthenticated ? <Housing /> : <Navigate to="/auth" />} />
          <Route path="/landlord-page" element={isAuthenticated ? <LandlordPage /> : <Navigate to="/auth" />} />
          <Route path="/meals" element={isAuthenticated ? <Meals /> : <Navigate to="/auth" />} />
          <Route path="/outlet-page" element={<OutletPage />} />
          <Route path="/customer-page" element={<CustomerPage />} />
          <Route path="/renter-page" element={<RenterPage />} />
          <Route path="/transport" element={<Transport />} />

        </Route>

        {/* 🔥 Auth remains separate because we don't want Navbar in Login Page */}
        <Route path="/auth" element={isAuthenticated ? <Navigate to="/" /> : <Auth />} />
      </Routes>
    </Router>
  );
};

export default App;
