const express = require('express');
const router = express.Router();
const c = require('../controllers/chatController');

router.post('/', c.handleChat);

module.exports = router;
