const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  subject: { type: String, required: true, trim: true },
  lecturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  target_semester: { type: Number, required: true, min: 1, max: 8 },
  target_department: { type: String, required: true, trim: true },
  day: { type: String, required: true, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] },
  start_time: { type: String, required: true }, // e.g., "09:00"
  end_time: { type: String, required: true },   // e.g., "10:00"
  room: { type: String, trim: true },
  section: { type: String, default: 'A' },
  priority: { type: String, enum: ['Normal', 'High'], default: 'Normal' },
  type: { type: String, enum: ['Lecture', 'Lab', 'Tutorial', 'Seminar'], default: 'Lecture' },
}, { timestamps: true });

scheduleSchema.index({ target_semester: 1, target_department: 1, day: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);
