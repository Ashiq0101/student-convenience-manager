const express = require("express");
const router = express.Router();
const MenuItem = require("../models/MenuItem");
const Outlet = require("../models/Outlet");
const authenticateToken = require("../middleware/authMiddleware");

// Get all menu items for a vendor
router.get("/:outletId", authenticateToken, async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ outlet: req.params.outletId });
    res.json(menuItems);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Add a new menu item
router.post("/add", authenticateToken, async (req, res) => {
  try {
    const { outletId, foodName, foodPrice, foodDescription } = req.body;

    const newMenuItem = new MenuItem({
      outlet: outletId,
      foodName,
      foodPrice,
      foodDescription,
    });

    await newMenuItem.save();
    res.status(201).json({ message: "Menu item added successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Update a menu item
router.patch("/update/:id", authenticateToken, async (req, res) => {
  try {
    const { foodName, foodPrice, foodDescription } = req.body;
    const updatedMenuItem = await MenuItem.findByIdAndUpdate(req.params.id, {
      foodName,
      foodPrice,
      foodDescription,
    }, { new: true });

    res.json(updatedMenuItem);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Delete a menu item
router.delete("/delete/:id", authenticateToken, async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ message: "Menu item deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
