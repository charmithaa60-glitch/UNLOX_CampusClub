const express = require('express');
const router = express.Router();
const { generateReport } = require('../controllers/reportController');
const { protect, isLecturer } = require('../middleware/authMiddleware');

router.get('/generate', protect, isLecturer, generateReport);

module.exports = router;
