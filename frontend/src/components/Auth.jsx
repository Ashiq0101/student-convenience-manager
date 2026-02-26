import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
const Auth = () => {
  const navigate = useNavigate();
  const [authType, setAuthType] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    classType: "student",
  });

  useEffect(() => {
    // ✅ Redirect to homepage if a user is already logged in
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      navigate("/");
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = authType === "signup" ? "/api/auth/signup" : "/api/auth/login";
  
    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        alert(data.error || "Something went wrong");
        return;
      }
  
      if (authType === "signup") {
        alert("Signup successful! Please log in.");
        
        // ✅ Clear the form fields after signup
        setFormData({
          name: "",
          email: "",
          password: "",
          classType: "student",
        });
  
        // ✅ Force reload to show login form
        window.location.replace("/auth");
        return;
      }
  
      // ✅ Save token & user data (for login only)
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
  
      // ✅ Full reload to homepage after login
      window.location.replace("/");
  
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to sign up/login. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      {/* ✅ Floating Title (Moved OUTSIDE `center-container` to Stay at the Top) */}
      <h1 className="website-title">Student Convenience Manager</h1>

      <div className="center-container">
        {!authType ? (
          <>
            <h2>Welcome</h2>
            <p>Choose an option below:</p>
            
            {/* ✅ Wrapped Buttons in a New Div */}
            <div className="button-wrapper">
              <button className="button signup" onClick={() => setAuthType("signup")}>
                Sign Up
              </button>
              <button className="button login" onClick={() => setAuthType("login")}>
                Login
              </button>
            </div>
          </>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <h2>{authType === "signup" ? "Sign Up" : "Login"}</h2>

            {authType === "signup" && (
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            )}
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            {authType === "signup" && (
              <select name="classType" value={formData.classType} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="vendor">Vendor</option>
              </select>
            )}

            <button type="submit">{authType === "signup" ? "Sign Up" : "Login"}</button>

            <p
              onClick={() => setAuthType(authType === "signup" ? "login" : "signup")}
              style={{ cursor: "pointer", marginTop: "10px", color: "#f39c12" }}
            >
              {authType === "signup" ? "Already have an account? Login" : "Don't have an account? Sign Up"}
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default Auth;
