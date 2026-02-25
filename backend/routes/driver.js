const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const Driver = require("../models/Driver");
const Ride = require("../models/Ride");

router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user.userId });
    if (!driver) return res.status(404).json({ error: "Driver profile not found" });
    res.json(driver);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/ride", authenticateToken, async (req, res) => {
  try {
    const { pickupPoint, destination, vehicleType, availableSeats, rideTime, notes } = req.body;
    const driver = await Driver.findOne({ user: req.user.userId });
    if (!driver) return res.status(404).json({ error: "Driver not found" });

    const newRide = {
      pickupPoint,
      destination,
      vehicleType,
      availableSeats,
      rideTime,
      notes,
      createdAt: new Date()
    };

    driver.rides.push(newRide);
    driver.activeRide = newRide; // ✅ Set current ride as active
    await driver.save();

    const rideDoc = new Ride({
      driver: driver._id,
      pickupPoint,
      destination,
      vehicleType,
      availableSeats,
      rideTime,
      notes,
    });
    await rideDoc.save();

    res.status(201).json(newRide);
  } catch (err) {
    console.error("Error adding ride:", err);
    res.status(500).json({ error: "Failed to add ride" });
  }
});

router.get("/all-rides", async (req, res) => {
  try {
    const rides = await Ride.find().sort({ createdAt: -1 });
    res.status(200).json(rides);
  } catch (err) {
    console.error("Error fetching all rides:", err);
    res.status(500).json({ error: "Failed to fetch rides" });
  }
});

// ✅ Submit feedback and clear active ride
router.post("/feedback/:driverId", authenticateToken, async (req, res) => {
  try {
    const { comment, rating, rideId } = req.body;
    const driver = await Driver.findById(req.params.driverId);
    if (!driver) return res.status(404).json({ error: "Driver not found" });

    const feedback = {
      riderId: req.user.userId,
      comment,
      rating,
      rideId,
      createdAt: new Date(),
    };

    driver.feedbacks.push(feedback);
    driver.activeRide = null; // ✅ Clear active ride after completion
    await driver.save();

    res.status(201).json({ message: "Feedback submitted successfully." });
  } catch (err) {
    console.error("Error submitting feedback:", err);
    res.status(500).json({ error: "Failed to submit feedback" });
  }
});

module.exports = router;
