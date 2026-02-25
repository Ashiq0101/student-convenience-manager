const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  name: {
    type: String,
    required: true, // Store the real name of the user making the request
  },
  email: {
    type: String,
    required: true, // Store the email of the user making the request
  },
  phoneNumber: {
    type: String,
    required: true, // Store the phone number of the user
  },
  selfPicture: {
    type: String, // Store the path to the self picture
    required: true,
  },
  type: {
    type: String,
    enum: ["driver", "meals", "housing"],
    required: true,
  },
  documents: {
    type: [String], // Store URLs or paths to uploaded documents like driver's license
    required: true,
  },
  status: {
    type: String,
    enum: ["unverified", "approved", "rejected"],
    default: "unverified",
  },
}, { timestamps: true });

module.exports = mongoose.model("Request", requestSchema);
