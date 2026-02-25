const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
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
  selfPicture: {
    type: String,
    required: true,
  },
  licensePicture: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    default: "active",
  },
  rides: [
    {
      pickupPoint: String,
      destination: String,
      vehicleType: String,
      availableSeats: Number,
      rideTime: String,
      notes: String,
      createdAt: { type: Date, default: Date.now },
    }
  ],

  // ✅ Properly added outside the rides array
  activeRide: {
    type: Object,
    default: null,
  },

  feedbacks: [
    {
      riderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      comment: String,
      rating: Number,
      rideId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Ride",
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    }
  ],
}, { timestamps: true });

module.exports = mongoose.model("Driver", driverSchema);
