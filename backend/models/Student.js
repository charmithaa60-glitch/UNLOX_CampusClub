const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  usn: { type: String, unique: true, sparse: true },
  semester: { type: Number, required: true, min: 1, max: 8 },
  department: { type: String, required: true, trim: true }, // e.g., "AIML", "CSE", "ECE"
  section: { type: String, default: 'A' },
  batch: { type: String }, // e.g., "2022-2026"
  phone: { type: String },
  address: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
