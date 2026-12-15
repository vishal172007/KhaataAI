const jwt = require("jsonwebtoken");
const Employer = require("../models/Employer");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { businessName, phone, password } = req.body;

    if (!businessName || !phone || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await Employer.findOne({ phone });
    if (exists) {
      return res.status(400).json({ message: "Phone number already registered" });
    }

    const employer = await Employer.create({ businessName, phone, password });

    res.status(201).json({
      _id:          employer._id,
      businessName: employer.businessName,
      phone:        employer.phone,
      plan:         employer.plan,
      token:        generateToken(employer._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: "Phone and password are required" });
    }

    const employer = await Employer.findOne({ phone });
    if (!employer || !(await employer.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid phone or password" });
    }

    res.json({
      _id:          employer._id,
      businessName: employer.businessName,
      phone:        employer.phone,
      plan:         employer.plan,
      token:        generateToken(employer._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json(req.employer);
};

module.exports = { register, login, getMe };
