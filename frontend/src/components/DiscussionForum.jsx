import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaBell, FaEdit, FaTrash, FaComment } from "react-icons/fa";

const DiscussionForum = () => {
  const [unseenNotifications, setUnseenNotifications] = useState(0);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: "", content: "" });
  const [commentText, setCommentText] = useState({});
  const [editingPost, setEditingPost] = useState(null);
  const navigate = useNavigate();

  // ✅ Fetch current user details
  const [currentUser, setCurrentUser] = useState(null);
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/auth");
        return;
      }
      try {
        const response = await fetch("http://localhost:5000/api/profile/me", {
          method: "GET",
          headers: { Authorization: token },
        });
        const data = await response.json();
        if (response.ok) {
          setCurrentUser(data);
          setUnseenNotifications(data.notifications?.length || 0);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, [navigate]);

  // ✅ Fetch all posts
  const fetchPosts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/forum");
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // ✅ Handle creating a new post
  const handleCreatePost = async () => {
    if (!newPost.title || !newPost.content) {
      alert("Title and content are required!");
      return;
    }
    const token = localStorage.getItem("token");
    try {
      const response = await fetch("http://localhost:5000/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: token },
        body: JSON.stringify(newPost),
      });
      if (response.ok) {
        setNewPost({ title: "", content: "" });
        fetchPosts();
      } else {
        alert("Failed to post.");
      }
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  // ✅ Handle deleting a post
  const handleDeletePost = async (postId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/forum/${postId}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });
      if (response.ok) {
        fetchPosts();
      } else {
        alert("Failed to delete post.");
      }
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  // ✅ Handle editing a post
  const handleEditClick = (post) => {
    setEditingPost({ ...post });
  };

  const handleSaveEdit = async () => {
    if (!editingPost.content.trim()) {
      alert("Content cannot be empty!");
      return;
    }
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/forum/${editingPost._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: token },
        body: JSON.stringify({ title: editingPost.title, content: editingPost.content }),
      });
      if (response.ok) {
        setEditingPost(null);
        fetchPosts();
      } else {
        alert("Failed to edit post.");
      }
    } catch (error) {
      console.error("Error editing post:", error);
    }
  };

  // ✅ Handle adding a comment
  const handleAddComment = async (postId) => {
    if (!commentText[postId]) return;
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/forum/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: token },
        body: JSON.stringify({ text: commentText[postId] }),
      });
      if (response.ok) {
        setCommentText({ ...commentText, [postId]: "" });
        fetchPosts();
      } else {
        alert("Failed to comment.");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  // ✅ Handle deleting a comment
  const handleDeleteComment = async (postId, commentId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/forum/${postId}/comments/${commentId}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });
      if (response.ok) {
        fetchPosts();
      } else {
        alert("Failed to delete comment.");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
    }
  };

  return (
    <div>
      {/* ✅ Navbar (Same as Profile Page) */}
      <nav className="navbar">
        <h1 className="nav-title">
          <Link to="/" style={{ textDecoration: "none", color: "white" }}>
            Student Convenience Manager
          </Link>
        </h1>
        <ul className="nav-links">
          <li><Link to="/housing">Housing</Link></li>
          <li><Link to="/ride-sharing">Ride Sharing</Link></li>
          <li><Link to="/">Transport</Link></li>
          <li><Link to="/">Meals</Link></li>
          <li><Link to="/profile"><FaUser /> Profile</Link></li>
          <li>
            <Link to="/notifications" className="notification-link">
              <FaBell /> Notifications {unseenNotifications > 0 && <span className="notification-badge">{unseenNotifications}</span>}
            </Link>
          </li>
          <li>
            <button onClick={() => { localStorage.clear(); navigate("/auth"); }} className="logout-btn">
              Logout
            </button>
          </li>
        </ul>
      </nav>
  
      {/* ✅ Main Discussion Forum */}
      <div className="discussion-container">
        <div className="create-post-box">
          <input type="text" placeholder="Title (Max 50 words)" value={newPost.title} onChange={(e) => setNewPost({ ...newPost, title: e.target.value })} />
          <textarea placeholder="Write your post (Max 1000 words)..." value={newPost.content} onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}></textarea>
          <button className="post-btn" onClick={handleCreatePost}>Post</button>
        </div>
  
        <div className="posts-container">
          {posts.map((post) => (
            <div key={post._id} className="post-item">
              <div className="post-header">
                <div className="post-user-info">
                  <img className="post-profile-pic" src={post.userProfilePic ? `http://localhost:5000${post.userProfilePic}` : `https://ui-avatars.com/api/?name=${post.userName}&background=random`} alt="User" />
                  <span className="post-username">{post.userName}</span>
                </div>
                {currentUser?._id === post.user && (
                  <div className="post-actions">
                    <button onClick={() => handleDeletePost(post._id)}><FaTrash /> Delete</button>
                    <button onClick={() => handleEditClick(post)}><FaEdit /> Edit</button>
                  </div>
                )}
              </div>
  
              <h3 className="post-title">{post.title}</h3>
              <p className="post-content">{post.content}</p>
  
              {editingPost?._id === post._id ? (
                <div className="edit-post-box">
                  <input type="text" value={editingPost.title} onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })} className="edit-input" />
                  <textarea value={editingPost.content} onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })} className="edit-textarea"></textarea>
                  <button className="save-edit-btn" onClick={handleSaveEdit}>Save</button>
                </div>
              ) : null}
  
              <div className="comment-section">
                {post.comments?.map((comment) => (
                  <div key={comment._id} className="comment-box">
                    <strong>{comment.userName}</strong>: {comment.text}
                    {currentUser?._id === comment.user && (
                      <button className="comment-delete-btn" onClick={() => handleDeleteComment(post._id, comment._id)}>
                        <FaTrash />
                      </button>
                    )}
                  </div>
                ))}
                <input type="text" placeholder="Write a comment..." value={commentText[post._id] || ""} onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })} className="comment-input" />
                <button className="comment-btn" onClick={() => handleAddComment(post._id)}><FaComment /> Comment</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  
};

export default DiscussionForum;
