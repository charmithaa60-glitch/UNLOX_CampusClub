const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Late'], default: 'Absent' },
});

const attendanceSchema = new mongoose.Schema({
  schedule: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule' },
  subject: { type: String, required: true },
  lecturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  target_semester: { type: Number, required: true },
  target_department: { type: String, required: true },
  date: { type: Date, required: true },
  records: [attendanceRecordSchema],
}, { timestamps: true });

attendanceSchema.index({ target_semester: 1, target_department: 1, date: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
