const mongoose = require("mongoose");

const landlordSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",  // Link to the User model (account info)
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  profilePicture: {
    type: String,  // URL of the profile picture (optional)
    required: true,
  },
  isVerified: {
    type: Boolean,
    default: false,  // Set to false initially; admin updates this
  },
}, { timestamps: true });

module.exports = mongoose.model("Landlord", landlordSchema);
