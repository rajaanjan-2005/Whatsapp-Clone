const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// POST /api/users/login — login existing user
const loginUser = async (req, res) => {
  try {
    const { identifier } = req.body;
    
    if (!identifier || !identifier.trim()) {
      return res.status(400).json({ error: 'Username is required' });
    }

    const cleanName = identifier.trim().toLowerCase();
    const user = await User.findOne({ username: cleanName });

    if (!user) {
      return res.status(404).json({ error: 'User not found. Please create an account.' });
    }

    res.status(200).json({
      _id: user._id,
      username: user.username,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/users/register — register new user
const registerUser = async (req, res) => {
  try {
    const { identifier } = req.body;
    
    if (!identifier || !identifier.trim()) {
      return res.status(400).json({ error: 'Username is required' });
    }

    const cleanName = identifier.trim().toLowerCase();
    
    let user = await User.findOne({ username: cleanName });
    if (user) {
      return res.status(400).json({ error: 'Username already exists. Please sign in.' });
    }

    user = await User.create({ username: cleanName });

    res.status(201).json({
      _id: user._id,
      username: user.username,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// GET /api/users/me — get current user from JWT token
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.status(200).json({
      _id: user._id,
      username: user.username,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/users — get all users
const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: 1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { loginUser, registerUser, getMe, getUsers };
