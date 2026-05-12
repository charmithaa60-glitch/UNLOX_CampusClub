const Note = require('../models/Note');
const Student = require('../models/Student');
const { sendNotificationsToStudents } = require('../services/notificationService');

// POST /api/notes/create — Lecturer only
exports.createNote = async (req, res) => {
  try {
    const { title, description, subject, target_semester, target_department, fileUrl, fileType, tags } = req.body;
    if (!title || !subject || !target_semester || !target_department) {
      return res.status(400).json({ error: 'title, subject, target_semester, target_department required' });
    }

    const note = await Note.create({
      title, description, subject,
      lecturer: req.user._id,
      target_semester: Number(target_semester),
      target_department,
      fileUrl: fileUrl || '',
      fileType: fileType || '',
      tags: tags || [],
    });

    await sendNotificationsToStudents({
      title: `📚 New Note: ${title}`,
      message: `New ${subject} study material "${title}" has been uploaded.`,
      type: 'announcement',
      related_id: note._id,
      related_model: 'Note',
      target_semester: Number(target_semester),
      target_department,
    });

    res.status(201).json(note);
  } catch (err) {
    console.error('[Notes] Create error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/notes/student
exports.getStudentNotes = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ error: 'Student profile not found' });

    const notes = await Note.find({
      target_semester: student.semester,
      target_department: student.department,
    })
      .populate('lecturer', 'name email')
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/notes/lecturer
exports.getLecturerNotes = async (req, res) => {
  try {
    const notes = await Note.find({ lecturer: req.user._id }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/notes/:id
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Not found' });
    if (note.lecturer.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorised' });
    await note.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
