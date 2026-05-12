const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  subject: { type: String, required: true, trim: true },
  lecturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  target_semester: { type: Number, required: true, min: 1, max: 8 },
  target_department: { type: String, required: true, trim: true },
  fileUrl: { type: String },       // URL/path to uploaded file
  fileType: { type: String },      // 'pdf', 'ppt', 'doc', etc.
  tags: [{ type: String }],
}, { timestamps: true });

noteSchema.index({ target_semester: 1, target_department: 1, subject: 1 });

module.exports = mongoose.model('Note', noteSchema);
