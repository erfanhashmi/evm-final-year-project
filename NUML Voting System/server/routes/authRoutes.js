const express = require('express');
const router = express.Router();
const {
  login,
  getMe
} = require('../controllers/authController');
const { protect, restrictToAdmin } = require('../middleware/authMiddleware');

router.post('/login', login);
// Public registration removed - only admins can register voters via /api/admin/voters
router.get('/me', protect, getMe);

module.exports = router;

