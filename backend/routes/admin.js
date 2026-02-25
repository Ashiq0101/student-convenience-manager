const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Request = require("../models/Request");
const authenticateToken = require("../middleware/authMiddleware");
const Driver = require("../models/Driver");  // Import the Driver model
const Outlet = require("../models/Outlet");  // ✅ Add this line

// Get all users (admin only)
router.get("/users", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || !user.admin) return res.status(403).json({ error: "Access denied" });

    const users = await User.find({}, "-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Delete user (non-admins only)
router.delete("/delete-user/:id", authenticateToken, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId);
    if (!currentUser || !currentUser.admin) return res.status(403).json({ error: "Access denied" });

    const userToDelete = await User.findById(req.params.id);
    if (!userToDelete || userToDelete.admin) {
      return res.status(403).json({ error: "Cannot delete admin users" });
    }

    // Delete from all relevant collections

    // 1. Delete user from the 'Request' collection
    await Request.deleteMany({ user: req.params.id });

    // 2. Delete user from the 'Driver' collection (if they exist)
    await Driver.deleteOne({ user: req.params.id });
    // 2.5. Delete user from the 'Outlet' collection (if they exist)
    await Outlet.deleteOne({ user: req.params.id });
    // 3. Delete user from the 'User' collection
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: "User and related data deleted from all collections." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


// View user history
router.get("/user/:id/history", authenticateToken, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId);
    if (!currentUser || !currentUser.admin) return res.status(403).json({ error: "Access denied" });

    const user = await User.findById(req.params.id).select("notifications");
    res.json(user.notifications || []);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Get all permission requests (admin only)
router.get("/requests", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || !user.admin) return res.status(403).json({ error: "Access denied" });

    // Populate the user field in the request to get user details like name
    const requests = await Request.find().populate("user", "name email class"); // Populate the user's name, email, and class
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Approve request (admin only)
// Approve request (admin only)
router.patch("/approve-request/:id", authenticateToken, async (req, res) => {
  try {
    const adminUser = await User.findById(req.user.userId);
    if (!adminUser || !adminUser.admin) return res.status(403).json({ error: "Access denied" });

    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ error: "Request not found" });

    if (request.type === "meals") {
      const existingOutlet = await Outlet.findOne({ user: request.user });
    
      if (existingOutlet) {
        // Update existing outlet info
        existingOutlet.vendorName = request.name;
        existingOutlet.vendorEmail = request.email;
        existingOutlet.vendorPhoneNumber = request.phoneNumber;
        existingOutlet.outletAddress = request.outletAddress;
        existingOutlet.foodPriceRange = request.foodPriceRange;
        existingOutlet.logoImage = request.selfPicture;
        await existingOutlet.save();
      } else {
        // Create a new outlet
        const newOutlet = new Outlet({
          user: request.user,
          vendorName: request.name,
          vendorEmail: request.email,
          vendorPhoneNumber: request.phoneNumber,
          outletAddress: "",
          foodPriceRange: "",
          logoImage: request.selfPicture,
        });
        await newOutlet.save();
      }
    }
    

    if (request.type === "driver") {
      const existingDriver = await Driver.findOne({ user: request.user });

      if (existingDriver) {
        existingDriver.name = request.name;
        existingDriver.email = request.email;
        existingDriver.phoneNumber = request.phoneNumber;
        existingDriver.selfPicture = request.selfPicture;
        existingDriver.licensePicture = request.documents[0];
        await existingDriver.save();
      } else {
        const newDriver = new Driver({
          user: request.user,
          name: request.name,
          email: request.email,
          phoneNumber: request.phoneNumber,
          selfPicture: request.selfPicture,
          licensePicture: request.documents[0],
        });
        await newDriver.save();
      }
    }

    if (request.type === "housing") {
      // 🏠 For Landlord (Housing) request
      const Landlord = require("../models/Landlord");

      const existingLandlord = await Landlord.findOne({ user: request.user });

      if (existingLandlord) {
        // Update existing landlord info
        existingLandlord.name = request.name;
        existingLandlord.email = request.email;
        existingLandlord.phoneNumber = request.phoneNumber;
        existingLandlord.profilePicture = request.selfPicture;
        existingLandlord.isVerified = true;
        await existingLandlord.save();
      } else {
        // Create a new verified landlord
        const newLandlord = new Landlord({
          user: request.user,
          name: request.name,
          email: request.email,
          phoneNumber: request.phoneNumber,
          profilePicture: request.selfPicture,
          isVerified: true,
        });
        await newLandlord.save();
      }
    }

    // Update the request status to approved
    request.status = "approved";
    await request.save();

    res.json({ message: "Request approved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


// Reject request (admin only)
router.patch("/reject-request/:id", authenticateToken, async (req, res) => {
  try {
    const adminUser = await User.findById(req.user.userId);
    if (!adminUser || !adminUser.admin) return res.status(403).json({ error: "Access denied" });

    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ error: "Request not found" });

    // Update the status to 'rejected' instead of removing the request
    request.status = "rejected";
    await request.save(); // Save the updated request

    res.json({ message: "Request rejected" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
