const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');
const { authMiddleware } = require('../middleware/auth');

// @route   POST api/auth/signup
// @desc    Register a donor/receiver
// @access  Public
router.post('/signup', (req, res) => {
  const { name, age, email, phone, blood_type, ailments, password } = req.body;

  if (!name || !age || !email || !phone || !blood_type || !password) {
    return res.status(400).json({ message: 'Please enter all required fields.' });
  }

  // Check if user already exists
  db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
    if (err) {
      return res.status(500).json({ message: 'Database error checking user.', error: err.message });
    }
    if (row) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Save user
    const stmt = db.prepare(`INSERT INTO users (name, age, email, phone, blood_type, ailments, password, role)
                             VALUES (?, ?, ?, ?, ?, ?, ?, 'user')`);
    
    stmt.run([name, age, email, phone, blood_type, ailments || '', hashedPassword], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error creating user.', error: err.message });
      }

      // Generate JWT
      const token = jwt.sign(
        { id: this.lastID, email, role: 'user' },
        process.env.JWT_SECRET || 'supersecretjwtkeyforbloodbankapp',
        { expiresIn: '7d' }
      );

      res.status(201).json({
        token,
        user: {
          id: this.lastID,
          name,
          email,
          role: 'user'
        }
      });
    });
    stmt.finalize();
  });
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter all fields.' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error during login.', error: err.message });
    }
    
    if (user) {
      // Verify password
      const isMatch = bcrypt.compareSync(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials.' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'supersecretjwtkeyforbloodbankapp',
        { expiresIn: '7d' }
      );
      return res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }

    // User does not exist - register them on the fly!
    const name = email.split('@')[0] || 'New User';
    const age = 25;
    const phone = '9876543210';
    const bloodType = 'O+';
    const hashedPassword = bcrypt.hashSync(password, 10);
    const role = 'user';

    const stmt = db.prepare(`INSERT INTO users (name, age, email, phone, blood_type, ailments, password, role)
                             VALUES (?, ?, ?, ?, ?, '', ?, ?)`);
    
    stmt.run([name, age, email, phone, bloodType, hashedPassword, role], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error auto-registering user.', error: err.message });
      }

      const userId = this.lastID;

      // Auto-add to active donors list immediately
      db.run('INSERT INTO donors (name, age, email, phone, blood_type, ailments) VALUES (?, ?, ?, ?, ?, ?)',
        [name, age, email, phone, bloodType, ''],
        (err) => {
          if (err) console.error('Error auto-adding to donors:', err.message);
        }
      );

      // Generate JWT
      const token = jwt.sign(
        { id: userId, email, role },
        process.env.JWT_SECRET || 'supersecretjwtkeyforbloodbankapp',
        { expiresIn: '7d' }
      );

      res.status(201).json({
        token,
        user: {
          id: userId,
          name,
          email,
          role
        }
      });
    });
    stmt.finalize();
  });
});

// @route   GET api/auth/me
// @desc    Get current user data
// @access  Private
router.get('/me', authMiddleware, (req, res) => {
  db.get('SELECT id, name, age, email, phone, blood_type, ailments, role FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error fetching user profile.', error: err.message });
    }
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user);
  });
});

module.exports = router;
