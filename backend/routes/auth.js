const express = require('express');
const router = express.Router();

// In-memory store for OTPs
// Structure: { email: { otp: '123456', expiresAt: Date.now() + 5*60*1000, attempts: 0, lastRequestedAt: Date.now() } }
const otpStore = {};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP
};

// Route: POST /api/auth/send-otp
router.post('/send-otp', (req, res) => {
  console.log(`\n[AUTH] Received send-otp request for: ${req.body.email}`);
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const now = Date.now();

  // Rate limiting for sending OTP (e.g., must wait 30 seconds between requests)
  if (otpStore[normalizedEmail]) {
    const lastReq = otpStore[normalizedEmail].lastRequestedAt;
    if (now - lastReq < 30 * 1000) {
      return res.status(429).json({ error: 'Please wait before requesting a new OTP.' });
    }
  }

  const otp = generateOTP();
  
  otpStore[normalizedEmail] = {
    otp: otp,
    expiresAt: now + 5 * 60 * 1000, // 5 minutes
    attempts: 0,
    lastRequestedAt: now
  };

  // Mock sending email
  console.log(`\n========================================`);
  console.log(`✉️  MOCK EMAIL SENT TO: ${normalizedEmail}`);
  console.log(`🔑  YOUR OTP IS: ${otp}`);
  console.log(`========================================\n`);

  res.json({ message: 'OTP sent successfully (check console)' });
});

// Route: POST /api/auth/verify-otp
router.post('/verify-otp', (req, res) => {
  console.log(`\n[AUTH] Received verify-otp request for: ${req.body.email}`);
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const record = otpStore[normalizedEmail];

  if (!record) {
    return res.status(400).json({ error: 'No OTP requested for this email. Please request a new one.' });
  }

  const now = Date.now();

  // Check if expired
  if (now > record.expiresAt) {
    delete otpStore[normalizedEmail];
    return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
  }

  // Check max attempts
  if (record.attempts >= 5) {
    delete otpStore[normalizedEmail];
    return res.status(400).json({ error: 'Too many failed attempts. Please request a new OTP.' });
  }

  // Check valid OTP
  if (record.otp !== otp.toString()) {
    record.attempts += 1;
    return res.status(400).json({ error: `Incorrect OTP. Attempts remaining: ${5 - record.attempts}` });
  }

  // Success
  delete otpStore[normalizedEmail];
  res.json({ message: 'OTP verified successfully' });
});

module.exports = router;
