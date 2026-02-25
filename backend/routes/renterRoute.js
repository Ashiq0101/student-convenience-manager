const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Renter = require("../models/Renter"); // Import Renter model
const FlatListing = require("../models/FlatListing"); // Import FlatListing model
const authenticateToken = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

// ===== Multer Configuration for uploads =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// ===== 1. Submit a request to become a renter (Save to Renter Collection) =====
router.post(
  "/request-renter",
  authenticateToken,
  upload.fields([
    { name: "nid", maxCount: 1 },
    { name: "self", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.userId);
      if (!user) return res.status(404).json({ error: "User not found" });

      const { name, email, phoneNumber } = req.body;
      const nidFileUrl = req.files?.nid ? `/uploads/${req.files.nid[0].filename}` : null;
      const selfFileUrl = req.files?.self ? `/uploads/${req.files.self[0].filename}` : null;

      // Create a new renter entry directly in the Renter collection
      const newRenter = new Renter({
        user: user._id,
        name,
        email,
        phoneNumber,
        documents: [nidFileUrl],
        selfPicture: selfFileUrl,
      });

      await newRenter.save();
      res.status(201).json({ message: "Renter registration successful!" });
    } catch (err) {
      console.error("Error:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ===== 2. Check if renter exists =====
router.get("/check-renter/:userId", async (req, res) => {
  try {
    const renter = await Renter.findOne({ user: req.params.userId });
    if (renter) {
      return res.json(renter); // If renter exists, return the renter data
    } else {
      return res.status(404).json({ error: "No renter found" }); // No renter found for the user
    }
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/available-flats", authenticateToken, async (req, res) => {
    try {
      // Find all available flats
      const flats = await FlatListing.find({ isAvailable: true })
        .populate("landlord", "vendorName vendorPhoneNumber") // Populate landlord info (optional)
        .exec();
  
      if (flats.length === 0) {
        return res.status(404).json({ message: "No available flats found." });
      }
  
      res.json(flats); // Send flats data to the client
    } catch (err) {
      console.error("Error fetching flats:", err);
      res.status(500).json({ error: "Server error" });
    }
  });
// ===== 4. Get Renter Profile =====
router.get("/profile/me", authenticateToken, async (req, res) => {
    try {
      const renter = await Renter.findOne({ user: req.user.userId }); // Find renter by userId
      if (!renter) return res.status(404).json({ message: "Renter not found" });
  
      res.json(renter); // Return the renter profile
    } catch (err) {
      console.error("Error fetching renter:", err);
      res.status(500).json({ error: "Server error" });
    }
  });
  
  module.exports = router;