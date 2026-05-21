const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Lecturer = require('../models/Lecturer');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const { checkConnection } = require('../config/db');

// POST /api/auth/register
exports.register = async (req, res, next) => {
  const dbStatus = checkConnection();
  if (!dbStatus.isConnected) {
    return res.status(503).json({ error: 'Database connection is not established. Please check server logs or whitelisting.' });
  }

  console.log('[Auth] Register attempt:', req.body.email, 'Role:', req.body.role);
  try {
    const { name, email, password, role, semester, department, section, batch, employeeId, subjects_taught, designation } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'name, email, password, role are required' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already registered' });

    console.log('[Auth] Creating User...');
    const user = await User.create({ name, email, password, role });
    console.log('[Auth] User created:', user._id);

    // Create role-specific profile
    if (role === 'student') {
      console.log('[Auth] Creating Student profile...');
      if (!semester || !department) return res.status(400).json({ error: 'semester and department required for students' });
      await Student.create({ user: user._id, semester, department, section, batch });
    } else if (role === 'lecturer') {
      console.log('[Auth] Creating Lecturer profile...');
      if (!department) return res.status(400).json({ error: 'department required for lecturers' });
      await Lecturer.create({
        user: user._id,
        department,
        employeeId,
        designation,
        subjects_taught: subjects_taught || [],
      });
    }

    console.log('[Auth] Registration successful');
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error('[Auth] Register error details:', err);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const dbStatus = checkConnection();
  if (!dbStatus.isConnected) {
    return res.status(503).json({ error: 'Database unavailable. Please ensure your IP is whitelisted in MongoDB Atlas.' });
  }

  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    console.log('[Auth] Login attempt:', email);
    const user = await User.findOne({ email });
    if (!user) {
      console.log('[Auth] Login failed: User not found for email:', email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    console.log('[Auth] Password match result:', isMatch);

    if (!isMatch) {
      console.log('[Auth] Login failed: Password mismatch for email:', email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Fetch role-specific profile data
    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id });
    } else if (user.role === 'lecturer') {
      profile = await Lecturer.findOne({ user: user._id });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error('[Auth] Login error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = req.user;
    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id });
    } else if (user.role === 'lecturer') {
      profile = await Lecturer.findOne({ user: user._id });
    }
    res.json({ ...user.toObject(), profile });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
