const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// const User = require('../models/User');

const router = express.Router();

// Mock in-memory user storage for demo
const users = [
  {
    _id: '1',
    email: 'demo@safeair.com',
    password: '$2a$10$QCD4UgQ3yRQTQ7dBsR23R.oTUIX/8i5vUN/KeVQVWZjMwaZuqKz7K', // password: demo123
    name: 'Demo User',
    preferences: {
      voiceAlerts: true,
      routePreference: 'balanced'
    },
    stats: {
      timeSaved: 45,
      fuelSaved: 12,
      pollutionAvoided: 8
    }
  }
];

// Register user
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = {
      _id: Date.now().toString(),
      email,
      password: hashedPassword,
      name,
      preferences: {
        voiceAlerts: true,
        routePreference: 'balanced'
      },
      stats: {
        timeSaved: 0,
        fuelSaved: 0,
        pollutionAvoided: 0
      }
    };
    
    users.push(newUser);

    // Generate JWT
    const token = jwt.sign(
      { userId: newUser._id },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        preferences: newUser.preferences,
        stats: newUser.stats
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        preferences: user.preferences,
        stats: user.stats
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;