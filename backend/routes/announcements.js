const express = require('express');
const router = express.Router();
const c = require('../controllers/announcementController');
const { protect, isLecturer } = require('../middleware/authMiddleware');

router.post('/create', protect, isLecturer, c.createAnnouncement);
router.get('/', protect, c.getStudentAnnouncements);
router.get('/lecturer', protect, isLecturer, c.getLecturerAnnouncements);
router.put('/:id', protect, isLecturer, c.updateAnnouncement);
router.delete('/:id', protect, isLecturer, c.deleteAnnouncement);

module.exports = router;
