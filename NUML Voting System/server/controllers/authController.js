const jwt = require('jsonwebtoken');
const config = require('../config');
const Voter = require('../models/Voter');
const Admin = require('../models/Admin');

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRE
  });
};

// @desc    Login voter
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { voterId, password, role } = req.body;

    if (!voterId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide voter ID and password'
      });
    }

    if (role === 'admin') {
      // Admin login
      const admin = await Admin.findOne({ username: voterId });

      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const isMatch = await admin.comparePassword(password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const token = generateToken(admin._id, 'admin');

      res.status(200).json({
        success: true,
        token,
        user: {
          id: admin._id,
          username: admin.username,
          role: 'admin'
        }
      });
    } else {
      // Voter login
      const voter = await Voter.findOne({ voterId });

      if (!voter) {
        return res.status(401).json({
          success: false,
          message: 'Invalid voter ID or password'
        });
      }

      const isMatch = await voter.comparePassword(password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid voter ID or password'
        });
      }

      const token = generateToken(voter._id, 'voter');

      res.status(200).json({
        success: true,
        token,
        user: {
          id: voter._id,
          voterId: voter.voterId,
          name: voter.name,
          role: 'voter',
          hasVoted: voter.hasVoted
        }
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Register voter (Public)
// @route   POST /api/auth/register
// @access  Public
exports.registerVoter = async (req, res) => {
  try {
    const { voterId, name, password } = req.body;

    if (!voterId || !name || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide voter ID, name, and password'
      });
    }

    // Check if voter already exists
    const existingVoter = await Voter.findOne({ voterId });

    if (existingVoter) {
      return res.status(400).json({
        success: false,
        message: 'Voter ID already exists'
      });
    }

    const voter = await Voter.create({
      voterId,
      name,
      password
    });

    res.status(201).json({
      success: true,
      message: 'Voter registered successfully',
      data: {
        id: voter._id,
        voterId: voter.voterId,
        name: voter.name
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    let user;
    
    if (req.userRole === 'admin') {
      user = await Admin.findById(req.user._id).select('-password');
    } else {
      user = await Voter.findById(req.user._id).select('-password');
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        ...(req.userRole === 'admin' 
          ? { username: user.username, role: 'admin' }
          : { voterId: user.voterId, name: user.name, role: 'voter', hasVoted: user.hasVoted }
        )
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

