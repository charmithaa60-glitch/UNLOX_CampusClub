const express = require('express');
const router = express.Router();
const c = require('../controllers/eventController');

router.get('/', c.getEvents);
router.post('/', c.createEvent);
router.delete('/:id', c.deleteEvent);

module.exports = router;
