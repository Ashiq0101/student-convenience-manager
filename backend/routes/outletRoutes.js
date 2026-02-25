// ✅ outletRoutes.js (fully updated)

const express = require("express");
const router = express.Router();
const Outlet = require("../models/Outlet");
const MenuItem = require("../models/MenuItem");
const Customer = require("../models/Customer");
const authenticateToken = require("../middleware/authMiddleware");

// ✅ Update outlet details
router.patch("/update", authenticateToken, async (req, res) => {
  try {
    const { outletAddress, foodPriceRange } = req.body;

    const outlet = await Outlet.findOne({ user: req.user.userId });
    if (!outlet) return res.status(404).json({ message: "Outlet not found" });

    outlet.outletAddress = outletAddress;
    outlet.foodPriceRange = foodPriceRange;

    await outlet.save();
    res.json({ message: "Outlet details updated successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Get current user's outlet
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const outlet = await Outlet.findOne({ user: req.user.userId });
    if (!outlet) return res.status(404).json({ message: "Outlet not found" });

    res.json(outlet);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Get full subscriber details for a menu item
router.get("/subscribers/:menuItemId", authenticateToken, async (req, res) => {
  try {
    const { menuItemId } = req.params;
    const menuItem = await MenuItem.findById(menuItemId);

    if (!menuItem) return res.status(404).json({ error: "Menu item not found" });

    const subscribers = await Customer.find({ user: { $in: menuItem.subscribers } }).select("name phoneNumber photo");

    res.json(subscribers);
  } catch (err) {
    console.error("Error fetching subscribers:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
