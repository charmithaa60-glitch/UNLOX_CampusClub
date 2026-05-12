const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['assignment', 'announcement', 'event', 'schedule', 'system'], default: 'system' },
  related_id: { type: mongoose.Schema.Types.ObjectId }, // ObjectId of related assignment/announcement/event
  related_model: { type: String }, // e.g., 'Assignment'
  read: { type: Boolean, default: false },
  readAt: { type: Date },
}, { timestamps: true });

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
