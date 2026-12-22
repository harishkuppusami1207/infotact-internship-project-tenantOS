
const express = require("express");

const router = express.Router();

// Login API
router.post("/login", (req, res) => {
  const { email, username, password } = req.body;

  if ((!email && !username) || !password) {
    return res.status(400).json({
      success: false,
      message: "Email/Username and password are required"
    });
  }

  res.status(200).json({
    success: true,
    message: "Login API is working"

  });
});

module.exports = router;

