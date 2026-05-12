const express = require('express');
const router = express.Router();
const c = require('../controllers/eventController');
const { protect, isLecturer } = require('../middleware/authMiddleware');

router.post('/create', protect, isLecturer, c.createEvent);
router.get('/', protect, c.getEvents);
router.put('/:id', protect, isLecturer, c.updateEvent);
router.delete('/:id', protect, isLecturer, c.deleteEvent);

module.exports = router;
