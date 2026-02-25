const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema({
  outlet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Outlet",
    required: true,
  },
  foodName: {
    type: String,
    required: true,
  },
  foodDescription: {
    type: String,
    required: false,
  },
  foodPrice: {
    type: Number,
    required: true,
  },
  subscribers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: [],
  }]
}, { timestamps: true });

module.exports = mongoose.model("MenuItem", menuItemSchema);
