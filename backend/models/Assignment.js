const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  fileUrl: { type: String },
  submittedAt: { type: Date, default: Date.now },
  grade: { type: String },
  feedback: { type: String },
});

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  subject: { type: String, required: true, trim: true },
  lecturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  target_semester: { type: Number, required: true, min: 1, max: 8 },
  target_department: { type: String, required: true, trim: true },
  due_date: { type: Date, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Active', 'Closed'], default: 'Active' },
  attachments: [{
    url: String,
    name: String,
    fileType: String,
    size: Number,
    uploadedAt: { type: Date, default: Date.now }
  }],
  submissions: [submissionSchema],
  max_marks: { type: Number, default: 100 },
  ai_summary: { type: String }, // For future AI preview features
}, { timestamps: true });

// Index for fast filtering by semester + department
assignmentSchema.index({ target_semester: 1, target_department: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
