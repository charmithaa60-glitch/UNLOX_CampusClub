const express = require('express');
const router = express.Router();
const c = require('../controllers/scheduleController');
const { protect, isLecturer } = require('../middleware/authMiddleware');

router.post('/create', protect, isLecturer, c.createSchedule);
router.get('/student', protect, c.getStudentSchedules);
router.get('/lecturer', protect, isLecturer, c.getLecturerSchedules);
router.get('/semester/:semester/department/:department', protect, c.getByFilter);
router.put('/:id', protect, isLecturer, c.updateSchedule);
router.delete('/:id', protect, isLecturer, c.deleteSchedule);
router.post('/suggest', protect, isLecturer, c.suggestSchedule);

module.exports = router;
