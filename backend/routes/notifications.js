const express = require('express');
const router = express.Router();
const c = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, c.getNotifications);
router.get('/unread-count', protect, c.getUnreadCount);
router.put('/mark-all-read', protect, c.markAllRead);
router.put('/:id/read', protect, c.markRead);

module.exports = router;
