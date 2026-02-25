const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const signup = async (req, res) => {
  try {
    const { name, email, password, classType } = req.body;

    console.log("Received Signup Request:", req.body); // Debugging

    // Validate email format for students
    if (classType === "student" && !email.match(/\.(edu|ac\.[a-z]{2})$/)) {
      return res.status(400).json({ error: "Students must use an .edu or .ac domain email" });
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ error: "User already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    user = new User({ name, email, password: hashedPassword, class: classType });
    await user.save();

    console.log("User Created Successfully:", user); // Debugging

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Signup Error:", error); // Debugging
    res.status(500).json({ error: "Server error" });
  }
};


const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    // Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, class: user.class } });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { signup, login };
