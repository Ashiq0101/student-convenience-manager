const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Request = require("../models/Request");
const Landlord = require("../models/Landlord");
const FlatListing = require("../models/FlatListing"); 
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


// ===== 1. Submit a request to become a landlord =====
router.post(
  "/request-landlord",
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

      const newRequest = new Request({
        user: user._id,
        name,
        email,
        phoneNumber,
        type: "housing", // Important!
        status: "unverified",
        documents: [nidFileUrl],
        selfPicture: selfFileUrl,
      });

      await newRequest.save();
      res.status(201).json({ message: "Landlord verification request submitted successfully!" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);


// ===== 2. Check if landlord request exists =====
router.get("/check-landlord-request/:userId", async (req, res) => {
  try {
    const request = await Request.findOne({ user: req.params.userId, type: "housing" });
    if (request) {
      return res.json(request);
    } else {
      return res.status(404).json({ error: "No landlord request found" });
    }
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});


// ===== 3. Get landlord profile =====
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const landlord = await Landlord.findOne({ user: req.user.userId });

    if (!landlord) return res.status(404).json({ error: "Landlord profile not found" });

    res.json(landlord);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});


// ===== 4. Get all flats posted by landlord =====
router.get("/flats", authenticateToken, async (req, res) => {
  try {
    const landlord = await Landlord.findOne({ user: req.user.userId });
    if (!landlord) return res.status(404).json({ error: "Landlord not found" });

    const flats = await FlatListing.find({ landlord: landlord._id });
    res.json(flats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});


// ===== 5. Post a new flat for rent =====
router.post("/flat", authenticateToken, async (req, res) => {
  try {
    const landlord = await Landlord.findOne({ user: req.user.userId });
    if (!landlord) return res.status(404).json({ error: "Landlord not found" });

    const { title, description, rentAmount, address, numberOfRooms, availableFrom } = req.body;

    const newFlat = new FlatListing({
      landlord: landlord._id,
      title,
      description,
      rentAmount,
      address,
      numberOfRooms,
      availableFrom,
    });

    await newFlat.save();
    res.status(201).json(newFlat);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});


// ===== 6. Delete a flat =====
router.delete("/flat/:id", authenticateToken, async (req, res) => {
  try {
    const landlord = await Landlord.findOne({ user: req.user.userId });
    if (!landlord) return res.status(404).json({ error: "Landlord not found" });

    const flat = await FlatListing.findOne({ _id: req.params.id, landlord: landlord._id });
    if (!flat) return res.status(404).json({ error: "Flat not found or unauthorized" });

    await FlatListing.findByIdAndDelete(req.params.id);

    res.json({ message: "Flat deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
