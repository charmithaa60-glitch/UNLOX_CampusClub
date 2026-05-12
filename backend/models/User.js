const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['student', 'lecturer', 'admin'], default: 'student' },
  profilePicture: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function () {
  console.log('[Model] User pre-save hook triggered for:', this.email);
  if (!this.isModified('password')) {
    console.log('[Model] Password not modified, skipping hash');
    return;
  }
  console.log('[Model] Hashing password...');
  this.password = await bcrypt.hash(this.password, 12);
  console.log('[Model] Password hashed successfully');
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
