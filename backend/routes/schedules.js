const express = require('express');
const router = express.Router();
const c = require('../controllers/scheduleController');

router.get('/', c.getSchedules);
router.post('/', c.createSchedule);
router.put('/:id', c.updateSchedule);
router.delete('/:id', c.deleteSchedule);

module.exports = router;
