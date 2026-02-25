const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const Request = require("../models/Request");
const Customer = require("../models/Customer");
const multer = require("multer");
const path = require("path");

// 🔧 Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

/* ------------------- ✅ VENDOR ROUTES ------------------- */

// ✅ GET: Check if user has a vendor request for meals
router.get("/check-vendor/:userId", authenticateToken, async (req, res) => {
  try {
    const request = await Request.findOne({ user: req.params.userId, type: "meals" });
    if (request) {
      return res.json(request);
    } else {
      return res.status(404).json({ error: "No request found" });
    }
  } catch (err) {
    console.error("Vendor check error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ POST: Submit vendor request for meals
router.post(
  "/request-vendor",
  authenticateToken,
  upload.fields([{ name: "vendorLogo", maxCount: 1 }]),
  async (req, res) => {
    try {
      const { name, email, phoneNumber, foodPriceRange, outletAddress } = req.body;
      const logoFileUrl = req.files?.vendorLogo ? `/uploads/${req.files.vendorLogo[0].filename}` : null;

      const newRequest = new Request({
        user: req.user.userId,
        name,
        email,
        phoneNumber,
        selfPicture: logoFileUrl,
        type: "meals",
        documents: [logoFileUrl],
        status: "unverified",
        foodPriceRange,
        outletAddress,
      });

      await newRequest.save();
      res.status(201).json({ message: "Vendor request submitted successfully!" });
    } catch (err) {
      console.error("Vendor submission error:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

/* ------------------- ✅ CUSTOMER ROUTES ------------------- */

// ✅ GET: Check if user is already registered as a customer
router.get("/check-customer/:userId", authenticateToken, async (req, res) => {
  try {
    const customer = await Customer.findOne({ user: req.params.userId });
    if (customer) {
      return res.json(customer);
    } else {
      return res.status(404).json({ error: "Not registered as customer" });
    }
  } catch (err) {
    console.error("Customer check error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ POST: Register a new customer
router.post(
  "/customer",
  authenticateToken,
  upload.fields([{ name: "photo", maxCount: 1 }]),
  async (req, res) => {
    try {
      const { name, email, phoneNumber } = req.body;
      const photoUrl = req.files?.photo ? `/uploads/${req.files.photo[0].filename}` : null;

      const existing = await Customer.findOne({ user: req.user.userId });
      if (existing) {
        return res.status(400).json({ error: "Customer already exists." });
      }

      const newCustomer = new Customer({
        user: req.user.userId,
        name,
        email,
        phoneNumber,
        photo: photoUrl,
      });

      await newCustomer.save();
      res.status(201).json({ message: "Customer registered successfully!" });
    } catch (err) {
      console.error("Customer registration error:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

module.exports = router;
