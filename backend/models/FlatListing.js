const mongoose = require("mongoose");

const flatListingSchema = new mongoose.Schema({
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Landlord",  // Reference to the landlord who owns this flat
    required: true,
  },
  title: {
    type: String,
    required: true,  // Title of the flat (e.g., "2 BHK Flat in Downtown")
  },
  description: {
    type: String,
    required: true,  // Detailed description of the flat
  },
  rentAmount: {
    type: Number,
    required: true,  // Rent amount for the flat
  },
  address: {
    type: String,
    required: true,  // Address of the flat
  },
  numberOfRooms: {
    type: Number,
    required: true,  // Number of rooms in the flat
  },
  availableFrom: {
    type: Date,  // Date when the flat will be available for rent
    required: true,
  },
  isAvailable: {
    type: Boolean,
    default: true,  // Whether the flat is still available for rent
  },
}, { timestamps: true });

module.exports = mongoose.model("FlatListing", flatListingSchema);
