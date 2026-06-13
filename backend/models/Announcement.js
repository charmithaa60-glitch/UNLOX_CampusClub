const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  lecturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  target_semester: { type: Number, min: 1, max: 8 }, // null = all semesters
  target_department: { type: String, trim: true },    // null = all departments
  priority: { type: String, enum: ['Low', 'Normal', 'Medium', 'High', 'Urgent'], default: 'Normal' },
  pinned: { type: Boolean, default: false },
  attachments: [{ type: String }],
}, { timestamps: true });

announcementSchema.index({ target_semester: 1, target_department: 1, createdAt: -1 });

module.exports = mongoose.model('Announcement', announcementSchema);
