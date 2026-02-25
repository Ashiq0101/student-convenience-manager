require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const forumRoutes = require("./routes/forumRoutes");
const adminRoutes = require("./routes/admin");
const rideSharingRoutes = require("./routes/rideSharing");
const driverRoutes = require("./routes/driver"); // ✅ Import driver routes
const riderRoutes = require("./routes/rider"); // ✅ Import rider routes
const ridesRoutes = require("./routes/rides");
const landlordRoutes = require("./routes/landlordRoutes");
const mealsRoutes = require("./routes/meals");
const outletRoutes = require("./routes/outletRoutes");
const app = express();
const menuRoutes = require("./routes/menuRoutes");
const renterRoutes = require("./routes/renterRoute"); // Import renter routes// Middleware
const customerRoutes = require("./routes/customer");

app.use(express.json());
app.use(express.json());

app.use(cors({
  origin: "https://student-convenience-manager.vercel.app",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

app.options("*", cors());

// ✅ Serve profile picture uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Debugging: Log incoming requests
app.use((req, res, next) => {
  console.log(`Received request: ${req.method} ${req.url}`);
  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/forum", forumRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ride-sharing", rideSharingRoutes);
app.use("/api/driver", driverRoutes); // ✅ Driver routes added
app.use("/api/rider", riderRoutes); // ✅ Mount rider routes
app.use("/api/rides", ridesRoutes);
app.use("/api/landlord", landlordRoutes);
app.use("/api/meals", mealsRoutes);
app.use("/api/outlets", outletRoutes);
app.use("/api/menus", menuRoutes);
app.use("/api/renter", renterRoutes); // Mount renter routes
app.use("/api/customer", customerRoutes);

// // Debugging: Print all available routes
console.log("Available routes:");
app._router.stack.forEach((r) => {
  if (r.route && r.route.path) {
    console.log(`${r.route.stack[0].method.toUpperCase()} - ${r.route.path}`);
  }
});

module.exports = app;
