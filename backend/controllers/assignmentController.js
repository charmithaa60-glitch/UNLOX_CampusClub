const Assignment = require('../models/Assignment');
const Student = require('../models/Student');
const { sendNotificationsToStudents } = require('../services/notificationService');
const path = require('path');
const fs = require('fs');

// POST /api/assignments/create  — Lecturer only
exports.createAssignment = async (req, res) => {
  try {
    console.log('--- [DEBUG] Create Assignment V2 ---');
    console.log('Headers:', req.headers['content-type']);
    console.log('Body:', req.body);
    console.log('Files:', req.files);
    
    const body = req.body || {};
    const { title, description, subject, target_semester, target_department, due_date, priority, max_marks } = body;
    
    if (!title) {
      return res.status(400).json({ error: 'Mission Title is missing from the payload. (V2 Debug)' });
    }

    // Process uploaded files if any
    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        attachments.push({
          url: `/uploads/assignments/${file.filename}`,
          name: file.originalname,
          fileType: file.mimetype,
          size: file.size
        });
      });
    }

    const assignment = await Assignment.create({
      title, description, subject,
      lecturer: req.user._id,
      target_semester: Number(target_semester),
      target_department,
      due_date,
      priority: priority || 'Medium',
      max_marks: max_marks || 100,
      attachments
    });

    // Fan-out notifications to all matching students
    await sendNotificationsToStudents({
      title: `New Assignment: ${title}`,
      message: `A new ${subject} assignment "${title}" is due on ${new Date(due_date).toLocaleDateString()}.`,
      type: 'assignment',
      related_id: assignment._id,
      related_model: 'Assignment',
      target_semester: Number(target_semester),
      target_department,
    });

    res.status(201).json(assignment);
  } catch (err) {
    console.error('[Assignments] Create error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/assignments/student  — Student sees own semester/dept assignments
exports.getStudentAssignments = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ error: 'Student profile not found' });

    const assignments = await Assignment.find({
      target_semester: student.semester,
      target_department: student.department,
    })
      .populate('lecturer', 'name email')
      .sort({ due_date: 1 });

    res.json(assignments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/assignments/semester/:semester/department/:department  — Filtered
exports.getByFilter = async (req, res) => {
  try {
    const { semester, department } = req.params;
    const assignments = await Assignment.find({
      target_semester: Number(semester),
      target_department: department,
    })
      .populate('lecturer', 'name email')
      .sort({ due_date: 1 });

    res.json(assignments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/assignments/lecturer  — Lecturer sees own assignments
exports.getLecturerAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ lecturer: req.user._id })
      .sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/assignments/:id
exports.getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('lecturer', 'name email');
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/assignments/:id  — Lecturer only
exports.updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    if (assignment.lecturer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorised to edit this assignment' });
    }
    Object.assign(assignment, req.body);
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/assignments/:id  — Lecturer only
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    if (assignment.lecturer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorised' });
    }

    // Delete physical files
    if (assignment.attachments && assignment.attachments.length > 0) {
      assignment.attachments.forEach(file => {
        const filePath = path.join(__dirname, '..', file.url);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }

    await assignment.deleteOne();
    res.json({ success: true, message: 'Assignment deleted and files removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
