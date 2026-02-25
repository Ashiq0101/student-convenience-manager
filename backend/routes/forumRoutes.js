const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const Forum = require("../models/Forum");
const User = require("../models/User");

const router = express.Router();

/** ✅ CREATE A NEW POST **/
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required." });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    const newPost = new Forum({
      title,
      content,
      user: user._id,
      userName: user.name,
      userProfilePic: user.profilePic || "",
      comments: [],
    });

    await newPost.save();

    // ✅ Add notification for post creation
    await User.findByIdAndUpdate(user._id, {
      $push: {
        notifications: {
          type: "forum",
          message: `You posted in the discussion forum: "${title}"`,
          timestamp: new Date(),
        },
      },
    });

    res.status(201).json(newPost);
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

/** ✅ GET ALL POSTS **/
router.get("/", async (req, res) => {
  try {
    const posts = await Forum.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

/** ✅ DELETE A POST (Only by Owner) **/
router.delete("/:postId", authenticateToken, async (req, res) => {
  try {
    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: "Post not found." });

    if (post.user.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Unauthorized to delete this post." });
    }

    await post.deleteOne();

    // ✅ Add notification for post deletion
    await User.findByIdAndUpdate(req.user.userId, {
      $push: {
        notifications: {
          type: "forum",
          message: `You deleted your forum post: "${post.title}"`,
          timestamp: new Date(),
        },
      },
    });

    res.json({ message: "Post deleted successfully." });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

/** ✅ EDIT A POST (Only by Owner) **/
router.put("/:postId", authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: "Post not found." });

    if (post.user.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Unauthorized to edit this post." });
    }

    post.title = title || post.title;
    post.content = content || post.content;

    await post.save();

    // ✅ Add notification for editing post
    await User.findByIdAndUpdate(req.user.userId, {
      $push: {
        notifications: {
          type: "forum",
          message: `You edited your forum post: "${post.title}"`,
          timestamp: new Date(),
        },
      },
    });

    res.json(post);
  } catch (error) {
    console.error("Error editing post:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

/** ✅ ADD A COMMENT **/
router.post("/:postId/comments", authenticateToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Comment text is required." });

    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: "Post not found." });

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    const comment = {
      user: user._id,
      userName: user.name,
      userProfilePic: user.profilePic || "",
      text,
    };

    post.comments.push(comment);
    await post.save();

    // ✅ Notify the post owner if someone else commented
    if (post.user.toString() !== req.user.userId) {
      await User.findByIdAndUpdate(post.user, {
        $push: {
          notifications: {
            type: "forum",
            message: `${user.name} commented on your forum post: "${post.title}"`,
            timestamp: new Date(),
          },
        },
      });
    }

    // ✅ Notify the commenter
    await User.findByIdAndUpdate(user._id, {
      $push: {
        notifications: {
          type: "forum",
          message: `You commented on a forum post: "${post.title}"`,
          timestamp: new Date(),
        },
      },
    });

    res.json(post);
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

/** ✅ DELETE A COMMENT (Only by Owner) **/
router.delete("/:postId/comments/:commentId", authenticateToken, async (req, res) => {
  try {
    const post = await Forum.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: "Post not found." });

    const commentIndex = post.comments.findIndex(
      (comment) => comment._id.toString() === req.params.commentId
    );

    if (commentIndex === -1) return res.status(404).json({ error: "Comment not found." });

    if (post.comments[commentIndex].user.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Unauthorized to delete this comment." });
    }

    const deletedComment = post.comments[commentIndex].text;
    post.comments.splice(commentIndex, 1);
    await post.save();

    // ✅ Add notification for deleting comment
    await User.findByIdAndUpdate(req.user.userId, {
      $push: {
        notifications: {
          type: "forum",
          message: `You deleted your comment on forum post: "${post.title}"`,
          timestamp: new Date(),
        },
      },
    });

    res.json({ message: "Comment deleted successfully." });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
