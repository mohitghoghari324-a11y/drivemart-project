const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// 1. Register API (With expanded profile & KYC fields)
router.post('/register', async (req, res) => {
  try {
    const { 
      name, email, phone, pincode, address, 
      city, state, panCard, aadhaarNumber, password, role 
    } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email!" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      phone,
      pincode,
      address,
      city,
      state,
      panCard,
      aadhaarNumber,
      password: hashedPassword,
      role: role || 'user'
    });

    await newUser.save();
    res.status(201).json({ message: "Registration successful! Please Sign In." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Login API
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    // Jo tame JWT token use karta hov, to ahiya token generate karo (Ej: jwt.sign({ id: user._id, role: user.role }, 'YOUR_SECRET'))
    // E.g., const token = jwt.sign({ id: user._id }, 'secretKey', { expiresIn: '1d' });

    res.status(200).json({ 
      message: "Login successful!", 
      token: "sample-or-jwt-token", // Ahiya tamaro generated JWT token aavse
      role: user.role, // Aa 'admin' ya 'user' hase je database ma save chhe
      name: user.name,
      email: user.email 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Forgot / Reset Password API
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found with this email!" });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: "Password updated successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Get All Users API (For Admin Dashboard)
router.get('/users', async (req, res) => {
  try {
    // Password vagar badha users fetch karva
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

// 5. Get Logged-in User Profile API
router.get('/profile', async (req, res) => {
  try {
    // Header ma token aavse, tena thri user find karvo (Ahiya req.headers['authorization'] use thai sake)
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: "Access denied. No token provided!" });
    }

    // Jo tame JWT use karta hov to verify karvo, baki agar direct ID store hoy to te rite fetch karvu
    // (Ahiya aapde simple example mate email ya token thi fetch kariye chhiye)
    const userId = req.user?.id; // Athva jwt.verify(token, 'secret') thi ID mal se
    
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: "User not found!" });
      }
  
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials!" });
      }
  
      res.status(200).json({ 
        message: "Login successful!", 
        token: "sample-token",
        role: user.role, 
        name: user.name,
        email: user.email,
        phone: user.phone || '',          // Aa badha fields add karva zaruuri chhe
        address: user.address || '',
        pincode: user.pincode || '',
        city: user.city || '',
        state: user.state || '',
        panCard: user.panCard || ''
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });