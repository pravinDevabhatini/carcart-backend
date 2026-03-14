const jwt = require('jsonwebtoken');
const { PERMISSIONS } = require('../config/constants');

// Verify JWT token
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Not authorized. No token provided.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'carcart_secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Not authorized. Token invalid or expired.' });
  }
};

// Restrict to specific roles
const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: `Access denied. Required role(s): ${roles.join(', ')}` });
  }
  next();
};

// Check specific permission
const hasPermission = (permission) => (req, res, next) => {
  const perms = PERMISSIONS[req.user.role];
  if (!perms || !perms[permission]) {
    return res.status(403).json({ error: `Permission denied: ${permission}` });
  }
  next();
};

module.exports = { protect, restrictTo, hasPermission };
