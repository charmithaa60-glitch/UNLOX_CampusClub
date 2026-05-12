const Event = require('../models/Event');
const { sendNotificationsToStudents } = require('../services/notificationService');

// POST /api/events/create
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, category, target_department, image } = req.body;
    if (!title || !date) return res.status(400).json({ error: 'title and date required' });

    const event = await Event.create({
      title, description, date, time, location,
      organizer: req.user._id,
      category: category || 'Academic',
      target_department: target_department || null,
      image: image || '',
    });

    await sendNotificationsToStudents({
      title: `🎉 Event: ${title}`,
      message: `${title} on ${new Date(date).toLocaleDateString()} at ${location || 'Campus'}.`,
      type: 'event',
      related_id: event._id,
      related_model: 'Event',
      target_semester: null,
      target_department: target_department || null,
    });

    res.status(201).json(event);
  } catch (err) {
    console.error('[Events] Create error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/events
exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate('organizer', 'name email')
      .sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Not found' });
    Object.assign(event, req.body);
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
