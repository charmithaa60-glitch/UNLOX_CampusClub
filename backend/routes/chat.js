const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/chatController');

router.post('/', protect, c.handleChat);

module.exports = router;
