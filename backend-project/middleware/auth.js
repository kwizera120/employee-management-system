const jwt = require('jsonwebtoken');
const Session = require('../models/Session');

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smartpark_epms_jwt_secret_key_2026');

    // Single-user: we still keep per-user session guard
    if (!decoded.sessionId) {
      return res.status(401).json({ message: 'Session missing in token.' });
    }

    const session = await Session.findOne({ _id: decoded.sessionId, userId: decoded.userId });
    if (!session || session.isValid === false) {
      return res.status(401).json({ message: 'Session expired or logged out.' });
    }

    if (session.expiresAt && session.expiresAt < new Date()) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    req.user = decoded;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

module.exports = requireAuth;

