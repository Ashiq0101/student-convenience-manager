const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const Customer = require("../models/Customer");
const MenuItem = require("../models/MenuItem");

// ✅ GET: Fetch current customer profile
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const customer = await Customer.findOne({ user: req.user.userId });
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    res.json(customer);
  } catch (err) {
    console.error("Error fetching customer profile:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ NEW: Fetch all meal plans
router.get("/meals", authenticateToken, async (req, res) => {
  try {
    const items = await MenuItem.find().populate("outlet", "vendorName");
    res.json(items);
  } catch (err) {
    console.error("Error fetching meals:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ POST: Subscribe to a meal
router.post("/subscribe/:mealId", authenticateToken, async (req, res) => {
    try {
      const menuItem = await MenuItem.findById(req.params.mealId);
      if (!menuItem) return res.status(404).json({ error: "Meal not found" });
  
      // Prevent duplicate subscriptions
      const alreadySubscribed = menuItem.subscribers.includes(req.user.userId);
      if (alreadySubscribed) {
        return res.status(400).json({ error: "Already subscribed to this meal." });
      }
  
      menuItem.subscribers.push(req.user.userId);
      await menuItem.save();
  
      res.status(200).json({ message: "Subscribed successfully." });
    } catch (err) {
      console.error("Error subscribing to meal:", err);
      res.status(500).json({ error: "Server error" });
    }
  });
// POST /api/customer/unsubscribe/:mealId
router.post("/unsubscribe/:mealId", authenticateToken, async (req, res) => {
    try {
      const menuItem = await MenuItem.findById(req.params.mealId);
      if (!menuItem) return res.status(404).json({ error: "Meal not found" });
  
      menuItem.subscribers = menuItem.subscribers.filter(
        (id) => id.toString() !== req.user.userId
      );
      await menuItem.save();
  
      res.json({ message: "Unsubscribed successfully." });
    } catch (err) {
      console.error("Error unsubscribing:", err);
      res.status(500).json({ error: "Server error" });
    }
  });
  
module.exports = router;
