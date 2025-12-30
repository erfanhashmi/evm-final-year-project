const express = require('express');
const router = express.Router();
const {
  getCandidates,
  castVote
} = require('../controllers/voterController');
const { protect, restrictToVoter } = require('../middleware/authMiddleware');

router.get('/candidates', protect, restrictToVoter, getCandidates);
router.post('/vote/:candidateId', protect, restrictToVoter, castVote);

module.exports = router;

