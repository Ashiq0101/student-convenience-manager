const express = require("express");
const multer = require("multer");
const User = require("../models/User");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// ✅ Multer Configuration for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Store uploaded images in the "uploads" folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); // Unique filename
  },
});
const upload = multer({ storage });

// ✅ GET Profile Information
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password"); // Exclude password
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ UPDATE Profile (Now with Notifications)
router.post("/update", authenticateToken, upload.single("profilePic"), async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    let notifications = [];

    // ✅ Email Validation Based on User Class
    if (email) {
      const academicEmailRegex = /^[a-zA-Z0-9._%+-]+@(.*\.)?(edu|ac\.[a-zA-Z]{2,})$/;
      const isAcademicEmail = academicEmailRegex.test(email);

      if (user.class === "student" && !isAcademicEmail) {
        return res.status(400).json({ error: "Students must use an .edu or .ac.[country] email address." });
      }

      if (user.class === "vendor" && isAcademicEmail) {
        return res.status(400).json({ error: "Vendors cannot use .edu or .ac.[country] email addresses." });
      }

      if (user.email !== email) {
        notifications.push({ type: "email", message: "You changed your email." });
      }
    }

    // ✅ If a new profile picture is uploaded
    if (req.file) {
      user.profilePic = `/uploads/${req.file.filename}`;
      notifications.push({ type: "profilePic", message: "You changed your profile picture." });
    }

    // ✅ If the user changed their name
    if (name && user.name !== name) {
      notifications.push({ type: "name", message: "You changed your username." });
    }

    // ✅ Update User Info
    user.name = name || user.name;
    user.email = email || user.email;

    // ✅ Append new notifications to the user's notification list (limit to last 10)
    user.notifications = [...notifications, ...user.notifications].slice(0, 10);

    await user.save();
    res.json(user);
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ DELETE a Specific Profile Notification
router.delete("/notifications/:notificationId", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // ✅ Remove the notification by its ID
    user.notifications = user.notifications.filter(
      (notification) => notification._id.toString() !== req.params.notificationId
    );

    await user.save();
    res.json({ message: "Notification deleted successfully." });
  } catch (error) {
    console.error("Error deleting notification:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
// ✅ Mark all notifications as seen when visiting notifications page
router.post("/notifications/mark-seen", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // ✅ Mark all notifications as seen
    user.notifications.forEach((notif) => (notif.seen = true));

    await user.save();
    res.json({ message: "All notifications marked as seen." });
  } catch (error) {
    console.error("Error marking notifications as seen:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Update User Preferences
router.put("/preferences", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { preferences } = req.body;

    if (!preferences) {
      return res.status(400).json({ error: "Preferences data missing" });
    }

    // Save preferences directly
    user.preferences = preferences;
    await user.save();

    res.json({ message: "Preferences updated successfully", preferences });
  } catch (error) {
    console.error("Error updating preferences:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
