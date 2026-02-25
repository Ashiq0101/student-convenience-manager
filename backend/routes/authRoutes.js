const express = require("express");
const { signup, login } = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signup);  // Make sure this line exists
router.post("/login", login);

module.exports = router;
