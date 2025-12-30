const jwt = require('jsonwebtoken');
const config = require('../config');
const Voter = require('../models/Voter');
const Admin = require('../models/Admin');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    // Check if user is voter or admin
    if (decoded.role === 'voter') {
      req.user = await Voter.findById(decoded.id).select('-password');
      req.userRole = 'voter';
    } else if (decoded.role === 'admin') {
      req.user = await Admin.findById(decoded.id).select('-password');
      req.userRole = 'admin';
    } else {
      return res.status(401).json({
        success: false,
        message: 'Invalid token role'
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Restrict to admin only
exports.restrictToAdmin = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin only.'
    });
  }
  next();
};

// Restrict to voter only
exports.restrictToVoter = (req, res, next) => {
  if (req.userRole !== 'voter') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Voter only.'
    });
  }
  next();
};

