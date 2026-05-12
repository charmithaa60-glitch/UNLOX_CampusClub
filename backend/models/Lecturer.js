const mongoose = require('mongoose');

const lecturerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  employeeId: { type: String, unique: true, sparse: true },
  department: { type: String, required: true, trim: true },
  designation: { type: String, default: 'Assistant Professor' },
  subjects_taught: [{ type: String, trim: true }], // e.g., ["Machine Learning", "Data Structures"]
  phone: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Lecturer', lecturerSchema);
