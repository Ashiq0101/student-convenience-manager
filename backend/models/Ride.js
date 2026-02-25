const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema({
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Driver",
    required: true,
  },
  pickupPoint: {
    type: String,
    required: true,
  },
  destination: {
    type: String,
    required: true,
  },
  vehicleType: {
    type: String,
    required: true,
  },
  availableSeats: {
    type: Number,
    required: true,
  },
  rideTime: {
    type: String,
    required: true,
  },
  notes: {
    type: String,
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  complete_status: {
    type: Boolean,
    default: false,
  },
  bookedSeats: {  // Added field to store the booked user names
    type: [String],  // Array of strings to hold names of booked riders
    default: [],     // Empty array by default
  },
});

module.exports = mongoose.model("Ride", rideSchema);
