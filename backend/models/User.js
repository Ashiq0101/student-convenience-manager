const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  class: { type: String, enum: ["student", "vendor"], required: true },
  profilePic: { type: String, default: "" },
  admin: { type: Boolean, default: false },
  // ✅ Notifications
  notifications: [
    {
      type: { type: String, required: true }, // "name", "email", "profilePic"
      message: { type: String, required: true },
      seen: { type: Boolean, default: false },
      timestamp: { type: Date, default: Date.now },
    }
  ],

  // ✅ Preferences
  preferences: {
    riderGender: { type: String, default: "" },
    rideType: { type: String, default: "" },
    housingLocation: { type: String, default: "" },
    housingRentRange: {
      min: { type: String, default: "" },
      max: { type: String, default: "" },
    },
    mealPriceRange: {
      min: { type: String, default: "" },
      max: { type: String, default: "" },
    }
  }

}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);

