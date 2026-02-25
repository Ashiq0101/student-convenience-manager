const mongoose = require("mongoose");

const renterSchema = new mongoose.Schema({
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

  documents: [String], // Array of file URLs
  selfPicture: String,
}, { timestamps: true });

module.exports = mongoose.model("Renter", renterSchema);
