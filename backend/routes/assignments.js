const express = require('express');
const router = express.Router();
const c = require('../controllers/assignmentController');
const { protect, isLecturer } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// POST /api/assignments/create  — Lecturer only
router.post('/create', protect, isLecturer, upload.array('files', 5), c.createAssignment);

// TEST ROUTE
router.get('/test-v2', (req, res) => res.json({ message: "V2 BACKEND IS ALIVE" }));

// GET /api/assignments/student  — Student sees their filtered assignments
router.get('/student', protect, c.getStudentAssignments);

// GET /api/assignments/lecturer  — Lecturer sees their own assignments
router.get('/lecturer', protect, isLecturer, c.getLecturerAssignments);

// GET /api/assignments/semester/:semester/department/:department
router.get('/semester/:semester/department/:department', protect, c.getByFilter);

// GET /api/assignments/:id
router.get('/:id', protect, c.getAssignmentById);

// PUT /api/assignments/:id
router.put('/:id', protect, isLecturer, c.updateAssignment);

// DELETE /api/assignments/:id
router.delete('/:id', protect, isLecturer, c.deleteAssignment);

module.exports = router;
