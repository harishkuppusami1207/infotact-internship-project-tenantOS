
const express = require("express");

const router = express.Router();

const {
  register,
  login
} = require("../controllers/auth.controller");

// User Registration API
router.post("/register", register);

// User Login API
router.post("/login", login);

module.exports = router;
