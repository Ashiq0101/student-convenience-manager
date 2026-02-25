const mongoose = require("mongoose");

const outletSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  vendorName: {
    type: String,
    required: true,
  },
  vendorEmail: {
    type: String,
    required: true,
  },
  vendorPhoneNumber: {
    type: String,
    required: true,
  },
  outletAddress: {
    type: String,   // ✅ Not required anymore
  },
  foodPriceRange: {
    type: String,   // ✅ Not required anymore
  },
  logoImage: {
    type: String,
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model("Outlet", outletSchema);
