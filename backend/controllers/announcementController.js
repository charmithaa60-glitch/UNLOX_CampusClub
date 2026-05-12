const Announcement = require('../models/Announcement');
const Student = require('../models/Student');
const { sendNotificationsToStudents } = require('../services/notificationService');

// POST /api/announcements/create  — Lecturer only
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, target_semester, target_department, priority, pinned } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'title and content are required' });

    const announcement = await Announcement.create({
      title, content,
      lecturer: req.user._id,
      target_semester: target_semester ? Number(target_semester) : null,
      target_department: target_department || null,
      priority: priority || 'Normal',
      pinned: pinned || false,
    });

    await sendNotificationsToStudents({
      title: `📢 Announcement: ${title}`,
      message: content.substring(0, 120),
      type: 'announcement',
      related_id: announcement._id,
      related_model: 'Announcement',
      target_semester: target_semester ? Number(target_semester) : null,
      target_department: target_department || null,
    });

    res.status(201).json(announcement);
  } catch (err) {
    console.error('[Announcements] Create error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/announcements  — Students see announcements for their semester/dept + global ones
exports.getStudentAnnouncements = async (req, res) => {
  try {
    let semesterFilter = null;
    let deptFilter = null;

    // If logged-in student, use their profile
    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      if (student) {
        semesterFilter = student.semester;
        deptFilter = student.department;
      }
    }

    // Show global announcements (no semester/dept) + matching ones
    const query = {
      $or: [
        { target_semester: null, target_department: null },
        ...(semesterFilter ? [{ target_semester: semesterFilter }] : []),
        ...(deptFilter ? [{ target_department: deptFilter }] : []),
        ...(semesterFilter && deptFilter ? [{ target_semester: semesterFilter, target_department: deptFilter }] : []),
      ]
    };

    const announcements = await Announcement.find(query)
      .populate('lecturer', 'name email')
      .sort({ pinned: -1, createdAt: -1 });

    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/announcements/all  — Lecturer sees all their announcements
exports.getLecturerAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({ lecturer: req.user._id })
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/announcements/:id
exports.updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ error: 'Not found' });
    if (announcement.lecturer.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorised' });
    Object.assign(announcement, req.body);
    await announcement.save();
    res.json(announcement);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/announcements/:id
exports.deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ error: 'Not found' });
    if (announcement.lecturer.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorised' });
    await announcement.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
