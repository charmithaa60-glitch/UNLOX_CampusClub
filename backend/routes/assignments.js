const express = require('express');
const router = express.Router();
const c = require('../controllers/assignmentController');

router.get('/', c.getAssignments);
router.post('/', c.createAssignment);
router.put('/:id', c.updateAssignment);
router.delete('/:id', c.deleteAssignment);

module.exports = router;
