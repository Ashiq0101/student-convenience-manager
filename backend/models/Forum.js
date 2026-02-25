const mongoose = require("mongoose");

const forumSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      maxlength: 50, // Limit title to 50 characters
    },
    content: {
      type: String,
      required: true,
      maxlength: 1000, // Limit post content to 1000 characters
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userProfilePic: {
      type: String,
      default: "", // Profile picture of the user who posted
    },
    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        userName: String,
        userProfilePic: String,
        text: {
          type: String,
          required: true,
          maxlength: 500, // Limit comment length
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

const Forum = mongoose.model("Forum", forumSchema);
module.exports = Forum;
