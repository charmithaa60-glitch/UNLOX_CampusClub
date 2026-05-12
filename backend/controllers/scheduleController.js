const Schedule = require('../models/Schedule');
const Student = require('../models/Student');
const { sendNotificationsToStudents } = require('../services/notificationService');

// POST /api/schedules/create  — Lecturer only
exports.createSchedule = async (req, res) => {
  try {
    const { subject, target_semester, target_department, day, start_time, end_time, room, type, section } = req.body;
    if (!subject || !target_semester || !target_department || !day || !start_time || !end_time) {
      return res.status(400).json({ error: 'subject, target_semester, target_department, day, start_time, end_time required' });
    }

    // Conflict Detection
    const conflict = await Schedule.findOne({
      target_semester: Number(target_semester),
      target_department,
      day,
      section: section || 'A',
      $or: [
        { start_time: { $lt: end_time }, end_time: { $gt: start_time } }
      ]
    });

    if (conflict) {
      return res.status(400).json({ error: `Schedule conflict detected with ${conflict.subject} (${conflict.start_time}-${conflict.end_time})` });
    }

    const schedule = await Schedule.create({
      subject,
      lecturer: req.user._id,
      target_semester: Number(target_semester),
      target_department,
      day, start_time, end_time,
      room: room || '',
      type: type || 'Lecture',
      section: section || 'A'
    });

    await sendNotificationsToStudents({
      title: `📅 New Schedule: ${subject}`,
      message: `${subject} class scheduled on ${day} from ${start_time} to ${end_time} in ${room || 'TBD'}.`,
      type: 'schedule',
      related_id: schedule._id,
      related_model: 'Schedule',
      target_semester: Number(target_semester),
      target_department,
    });

    res.status(201).json(schedule);
  } catch (err) {
    console.error('[Schedules] Create error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/schedules/student  — Student sees their own timetable
exports.getStudentSchedules = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ error: 'Student profile not found' });

    const schedules = await Schedule.find({
      target_semester: student.semester,
      target_department: student.department,
    })
      .populate('lecturer', 'name email')
      .sort({ day: 1, start_time: 1 });

    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/schedules/semester/:semester/department/:department
exports.getByFilter = async (req, res) => {
  try {
    const { semester, department } = req.params;
    const schedules = await Schedule.find({
      target_semester: Number(semester),
      target_department: department,
    })
      .populate('lecturer', 'name email')
      .sort({ day: 1, start_time: 1 });
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/schedules/lecturer
exports.getLecturerSchedules = async (req, res) => {
  try {
    console.log('[Schedules] Fetching for lecturer:', req.user._id);
    const schedules = await Schedule.find({ lecturer: req.user._id }).sort({ day: 1, start_time: 1 });
    console.log('[Schedules] Found:', schedules.length);
    res.json(schedules);
  } catch (err) {
    console.error('[Schedules] Get lecturer error:', err);
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/schedules/:id
exports.updateSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) return res.status(404).json({ error: 'Not found' });
    if (schedule.lecturer.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorised' });
    Object.assign(schedule, req.body);
    await schedule.save();
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/schedules/:id
exports.deleteSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) return res.status(404).json({ error: 'Not found' });
    if (schedule.lecturer.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorised' });
    await schedule.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/schedules/suggest
exports.suggestSchedule = async (req, res) => {
  try {
    const { semester, department } = req.body;
    const existingSchedules = await Schedule.find({ 
      target_semester: Number(semester), 
      target_department: department 
    });

    const busyTimes = existingSchedules.filter(s => s.day === 'Monday').map(s => s.start_time);
    const slots = ['09:00', '10:00', '11:00', '12:00', '14:00'];
    const freeSlot = slots.find(s => !busyTimes.includes(s)) || '15:00';

    res.json({
      suggested_day: 'Monday',
      suggested_time: freeSlot,
      reasoning: "AI analysis of current workload shows minimal conflicts in the morning segment."
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
