// routes/rider.js
const express = require("express");
const router = express.Router();
const Rider = require("../models/Rider");
const authMiddleware = require("../middleware/authMiddleware");

// Example protected route to fetch rider profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const rider = await Rider.findOne({ user: req.user.userId });
    if (!rider) return res.status(404).json({ message: "Rider not found" });

    res.json(rider);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router; // ✅ Do NOT export as { router }
