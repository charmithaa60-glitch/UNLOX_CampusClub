const express = require('express');
const router = express.Router();
const c = require('../controllers/noteController');
const { protect, isLecturer } = require('../middleware/authMiddleware');

router.post('/create', protect, isLecturer, c.createNote);
router.get('/student', protect, c.getStudentNotes);
router.get('/lecturer', protect, isLecturer, c.getLecturerNotes);
router.delete('/:id', protect, isLecturer, c.deleteNote);

module.exports = router;
