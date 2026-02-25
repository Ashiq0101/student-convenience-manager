const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Request = require("../models/Request");
const authenticateToken = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");
const Rider = require("../models/Rider"); // Add this line to import the Rider model

// File storage configuration for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Specify folder to save files
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Set file name to current timestamp
  },
});

const upload = multer({ storage: storage });

// Route for submitting a request to become a driver
router.post("/request-driver", authenticateToken, upload.fields([{ name: "license", maxCount: 1 }, { name: "self", maxCount: 1 }]), async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.class !== "student") return res.status(403).json({ error: "Only students can request driver permission" });

    const { name, email, phoneNumber } = req.body; // Fetch name, email, and phone number from the request body
    const licenseFileUrl = req.files?.license ? `/uploads/${req.files.license[0].filename}` : null; // Store the driver's license file path
    const selfFileUrl = req.files?.self ? `/uploads/${req.files.self[0].filename}` : null; // Store the self picture file path

    const newRequest = new Request({
      user: user._id,  // Reference to the user requesting
      name: name,      // Save the name provided in the request
      email: email,    // Save the email provided in the request
      phoneNumber: phoneNumber, // Save the phone number
      type: "driver",
      status: "unverified",
      documents: [licenseFileUrl], // Store the driver's license URL
      selfPicture: selfFileUrl,    // Store the self picture URL
    });

    await newRequest.save();
    res.status(201).json({ message: "Driver request submitted successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Check if a driver request already exists for the user
router.get("/check-request/:userId", async (req, res) => {
  try {
    const request = await Request.findOne({ user: req.params.userId });
    if (request) {
      return res.json(request); // Return the existing request if it exists
    } else {
      return res.status(404).json({ error: "No request found" }); // No request found for the user
    }
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Route to handle Rider registration
router.post("/request-rider", authenticateToken, upload.fields([{ name: "idCard", maxCount: 1 }, { name: "self", maxCount: 1 }]), async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.class !== "student") return res.status(403).json({ error: "Only students can request rider permission" });

    const { name, email, phoneNumber } = req.body; // Get the provided name, email, and phone number
    const idCardFileUrl = req.files?.idCard ? `/uploads/${req.files.idCard[0].filename}` : null; // ID card URL
    const selfFileUrl = req.files?.self ? `/uploads/${req.files.self[0].filename}` : null; // Self picture URL

    // Create a new Rider in the Riders collection
    const newRider = new Rider({
      user: user._id,  // Reference to the user
      name: name,      // Save the name provided
      email: email,    // Save the email provided
      phoneNumber: phoneNumber, // Save the phone number
      selfPicture: selfFileUrl,  // Save self picture
      idCardPicture: idCardFileUrl, // Save ID card picture
    });

    await newRider.save();  // Save the new rider to the database
    res.status(201).json({ message: "Rider registration successful!" });
  } catch (err) {
    console.error(err);  // Log the error for debugging
    res.status(500).json({ error: "Server error" });
  }
});

// Check if a user is a rider (check in the riders collection)
router.get("/check-rider/:userId", authenticateToken, async (req, res) => {
  try {
    const rider = await Rider.findOne({ user: req.params.userId }); // Check for the rider in the riders collection
    if (rider) {
      return res.json(rider); // Return the rider if found
    } else {
      return res.status(404).json({ error: "No rider found" }); // If not found, return 404
    }
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});


module.exports = router;