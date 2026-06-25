const express = require('express');
const router = express.Router();
const db = require('../database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// @route   GET api/donors
// @desc    Get all blood donors
// @access  Private (Authenticated users & admins)
router.get('/', authMiddleware, (req, res) => {
  db.all('SELECT * FROM donors', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error fetching donors.', error: err.message });
    }
    res.json(rows);
  });
});

// @route   POST api/donors
// @desc    Add a donor (Admin only)
// @access  Private/Admin
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const { name, age, email, phone, blood_type, ailments } = req.body;

  if (!name || !age || !email || !phone || !blood_type) {
    return res.status(400).json({ message: 'Please enter all required fields.' });
  }

  // Check if donor with email already exists
  db.get('SELECT * FROM donors WHERE email = ?', [email], (err, row) => {
    if (err) {
      return res.status(500).json({ message: 'Database error checking donor.', error: err.message });
    }
    if (row) {
      return res.status(400).json({ message: 'Donor with this email already exists.' });
    }

    db.run(
      'INSERT INTO donors (name, age, email, phone, blood_type, ailments) VALUES (?, ?, ?, ?, ?, ?)',
      [name, age, email, phone, blood_type, ailments || ''],
      function(err) {
        if (err) {
          return res.status(500).json({ message: 'Database error adding donor.', error: err.message });
        }
        res.status(201).json({
          id: this.lastID,
          name,
          age,
          email,
          phone,
          blood_type,
          ailments: ailments || ''
        });
      }
    );
  });
});

// @route   PUT api/donors/:id
// @desc    Update a donor (Admin only)
// @access  Private/Admin
router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { name, age, email, phone, blood_type, ailments } = req.body;
  const donorId = req.params.id;

  if (!name || !age || !email || !phone || !blood_type) {
    return res.status(400).json({ message: 'Please enter all required fields.' });
  }

  db.run(
    'UPDATE donors SET name = ?, age = ?, email = ?, phone = ?, blood_type = ?, ailments = ? WHERE id = ?',
    [name, age, email, phone, blood_type, ailments || '', donorId],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error updating donor.', error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ message: 'Donor not found.' });
      }
      res.json({
        id: parseInt(donorId),
        name,
        age,
        email,
        phone,
        blood_type,
        ailments: ailments || ''
      });
    }
  );
});

// @route   DELETE api/donors/:id
// @desc    Delete a donor (Admin only)
// @access  Private/Admin
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const donorId = req.params.id;

  db.run('DELETE FROM donors WHERE id = ?', [donorId], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error deleting donor.', error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Donor not found.' });
    }
    res.json({ message: 'Donor deleted successfully.' });
  });
});

module.exports = router;
