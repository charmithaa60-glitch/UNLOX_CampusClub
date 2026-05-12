const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  date: { type: Date, required: true },
  time: { type: String },          // e.g., "10:00 AM"
  location: { type: String, trim: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  image: { type: String },
  category: { type: String, enum: ['Academic', 'Cultural', 'Sports', 'Technical', 'Other'], default: 'Academic' },
  target_department: { type: String }, // null = all departments
  registrations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

eventSchema.index({ date: 1 });

module.exports = mongoose.model('Event', eventSchema);
