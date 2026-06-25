const express = require('express');
const router = express.Router();
const db = require('../database');
const { authMiddleware } = require('../middleware/auth');

// @route   GET api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', authMiddleware, (req, res) => {
  db.all(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Database error fetching notifications.', error: err.message });
      }
      const mapped = rows.map(n => {
        const obj = { ...n };
        obj.id = obj.id.toString();
        if (obj.user_id) obj.user_id = obj.user_id.toString();
        return obj;
      });
      res.json(mapped);
    }
  );
});

// @route   PATCH api/notifications/:id
// @desc    Mark a notification as read
// @access  Private
router.patch('/:id', authMiddleware, (req, res) => {
  const notificationId = req.params.id;

  db.run(
    'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
    [notificationId, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error marking notification as read.', error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ message: 'Notification not found.' });
      }
      res.json({ message: 'Notification marked as read.' });
    }
  );
});

module.exports = router;
