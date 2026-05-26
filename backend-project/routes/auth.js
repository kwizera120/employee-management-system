const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const User = require('../models/User');
const Session = require('../models/Session');
const singleUser = require('../config/singleUser');
const validate = require('../validators/validate');


const router = express.Router();

// ─── Twilio WhatsApp client ────────────────────────────────────────────────────
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// ─── Gmail (Nodemailer) transporter ───────────────────────────────────────────
const gmailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,       // your Gmail address
    pass: process.env.GMAIL_APP_PASSWORD, // Gmail App Password (not your normal password)
  },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const generateToken = (user, sessionId) => {
  return jwt.sign(
    { userId: user._id, username: user.username, role: user.role, sessionId },
    process.env.JWT_SECRET || 'smartpark_epms_jwt_secret_key_2026',
    { expiresIn: '8h' }
  );
};

const getOrCreateSingleUser = async () => {
  // ensure single user exists in DB
  const existing = await User.findOne({ username: singleUser.username });
  if (existing) return existing;

  const hashedPassword = await bcrypt.hash(singleUser.password, 10);
  const user = await User.create({
    username: singleUser.username,
    password: hashedPassword,
    role: singleUser.role,
  });
  return user;
};


/**
 * Send OTP via WhatsApp using Twilio.
 * The "from" number must be a Twilio WhatsApp-enabled number or the sandbox number.
 */
async function sendWhatsApp(to, code) {
  await twilioClient.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`, // e.g. whatsapp:+14155238886
    to: `whatsapp:${to}`,
    body: `Your SmartPark EPMS password reset code is: *${code}*\n\nThis code expires in 10 minutes. Do not share it with anyone.`,
  });
}

/**
 * Send OTP via Gmail using Nodemailer.
 */
async function sendGmail(to, code) {
  await gmailTransporter.sendMail({
    from: `"SmartPark EPMS" <${process.env.GMAIL_USER}>`,
    to,
    subject: 'SmartPark EPMS — Password Reset Code',
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #faf7ee; border-radius: 16px; border: 2px solid #313723;">
        <h2 style="margin: 0 0 8px; color: #313723; font-size: 22px;">SmartPark EPMS</h2>
        <p style="margin: 0 0 24px; color: #535948; font-size: 13px;">Password Reset Request</p>
        <div style="background: #313723; color: #faf7ee; border-radius: 12px; padding: 24px; text-align: center;">
          <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.3em; text-transform: uppercase; opacity: 0.6;">Your reset code</p>
          <p style="margin: 0; font-size: 40px; font-weight: 900; letter-spacing: 0.25em;">${code}</p>
        </div>
        <p style="margin: 24px 0 0; font-size: 12px; color: #535948;">This code expires in <strong>10 minutes</strong>. If you did not request a password reset, please ignore this email.</p>
      </div>
    `,
  });
}

// ─── Register (disabled: single-user mode) ────────────────────────────────
router.post('/register', async (_req, res) => {
  return res.status(403).json({ message: 'Registration disabled in single-user mode. Use /login.' });
});


// Password reset endpoints removed in single-user mode.
// (No register, no forgot/reset password.)

router.post('/forgot-password', (_req, res) => {
  return res.status(403).json({ message: 'Forgot password disabled in this project version.' });
});

router.post('/reset-password', (_req, res) => {
  return res.status(403).json({ message: 'Password reset disabled in this project version.' });
});


// ─── Login ────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const vUser = validate.isNonEmptyString ? validate.isNonEmptyString(username, 'Username') : null;
    if (vUser && !vUser.ok) return res.status(400).json({ message: vUser.message });

    // Single-user: compare only with fixed credentials
    if (username.trim() !== singleUser.username) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = await getOrCreateSingleUser();

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // create/refresh server session
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8h
    const session = await Session.create({
      userId: user._id,
      isValid: true,
      expiresAt,
      token: 'active',
    });

    const token = generateToken(user, session._id);

    return res.json({
      message: 'Login successful.',
      token,
      user: { username: user.username, role: user.role },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to login.' });
  }
});


// ─── Session Check ────────────────────────────────────────────────────────────
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.json({ authenticated: false });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smartpark_epms_jwt_secret_key_2026');

    if (!decoded?.sessionId) {
      return res.json({ authenticated: false });
    }

    const session = await Session.findOne({ _id: decoded.sessionId, userId: decoded.userId });
    if (!session || session.isValid === false) {
      return res.json({ authenticated: false });
    }

    return res.json({
      authenticated: true,
      username: decoded.username,
      role: decoded.role,
    });
  } catch (_error) {
    return res.json({ authenticated: false });
  }
});


// ─── Logout ───────────────────────────────────────────────────────────────────
router.post('/logout', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(200).json({ message: 'Logout successful.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smartpark_epms_jwt_secret_key_2026');

    if (decoded?.sessionId) {
      await Session.updateOne({ _id: decoded.sessionId }, { isValid: false });
    }

    return res.json({ message: 'Logout successful. Token revoked.' });
  } catch (_e) {
    return res.json({ message: 'Logout successful.' });
  }
});


module.exports = router;
