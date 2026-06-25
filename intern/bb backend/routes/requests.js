const express = require('express');
const router = express.Router();
const db = require('../database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// @route   GET api/requests
// @desc    Get blood requests (user views their own, admin views all)
// @access  Private
router.get('/', authMiddleware, (req, res) => {
  let query;
  let params = [];

  if (req.user.role === 'admin') {
    query = 'SELECT * FROM requests ORDER BY created_at DESC';
  } else {
    query = 'SELECT * FROM requests WHERE user_id = ? ORDER BY created_at DESC';
    params = [req.user.id];
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error fetching requests.', error: err.message });
    }
    const mapped = rows.map(r => {
      const obj = { ...r };
      if (obj.user_id) obj.user_id = obj.user_id.toString();
      obj.id = obj.id.toString();
      return obj;
    });
    res.json(mapped);
  });
});

// @route   POST api/requests
// @desc    Submit a request (Donor or Receiver)
// @access  Private
router.post('/', authMiddleware, (req, res) => {
  const { name, age, email, phone, blood_type, request_category, ailments, units } = req.body;

  if (!name || !age || !email || !phone || !blood_type || !request_category) {
    return res.status(400).json({ message: 'Please enter all required fields.' });
  }

  const numUnits = request_category === 'Receiver' ? parseInt(units) || 1 : null;

  db.run(
    `INSERT INTO requests (user_id, name, age, email, phone, blood_type, request_category, ailments, units, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
    [req.user.id, name, age, email, phone, blood_type, request_category, ailments || '', numUnits],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error creating request.', error: err.message });
      }
      res.status(201).json({
        id: this.lastID.toString(),
        user_id: req.user.id.toString(),
        name,
        age,
        email,
        phone,
        blood_type,
        request_category,
        ailments: ailments || '',
        units: numUnits,
        status: 'Pending'
      });
    }
  );
});

// @route   PATCH api/requests/:id
// @desc    Approve or reject a request (Admin only)
// @access  Private/Admin
router.patch('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { status } = req.body; // 'Approved', 'Rejected', 'Completed'
  const requestId = req.params.id;

  if (!status || !['Approved', 'Rejected', 'Completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status. Must be Approved, Rejected, or Completed.' });
  }

  db.get('SELECT * FROM requests WHERE id = ?', [requestId], (err, requestItem) => {
    if (err) {
      return res.status(500).json({ message: 'Database error finding request.', error: err.message });
    }
    if (!requestItem) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    db.run('UPDATE requests SET status = ? WHERE id = ?', [status, requestId], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error updating request status.', error: err.message });
      }

      // If status is Approved and it's a Donor request, add the user to the active donors pool
      if (status === 'Approved' && requestItem.request_category === 'Donor') {
        db.get('SELECT * FROM donors WHERE email = ?', [requestItem.email], (err, existingDonor) => {
          if (!err && !existingDonor) {
            db.run(
              'INSERT INTO donors (name, age, email, phone, blood_type, ailments) VALUES (?, ?, ?, ?, ?, ?)',
              [requestItem.name, requestItem.age, requestItem.email, requestItem.phone, requestItem.blood_type, requestItem.ailments || ''],
              (err) => {
                if (err) console.error('Error auto-adding donor from approved request:', err.message);
              }
            );
          }
        });
      }

      // Create notification for the user
      const message = `Your request to be a ${requestItem.request_category} of ${requestItem.blood_type} blood${
        requestItem.request_category === 'Receiver' ? ` (${requestItem.units} units)` : ''
      } has been ${status.toLowerCase()} by the admin.`;

      db.run(
        'INSERT INTO notifications (user_id, message, is_read) VALUES (?, ?, 0)',
        [requestItem.user_id, message],
        (err) => {
          if (err) console.error('Error creating notification:', err.message);
        }
      );

      res.json({
        id: requestId,
        status,
        message: `Request ${status.toLowerCase()} successfully.`
      });
    });
  });
});

module.exports = router;
