const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  addCandidate,
  updateCandidate,
  deleteCandidate,
  getResults,
  getSettings,
  updateSettings,
  getVoters,
  getTurnout,
  addVoter,
  updateVoter,
  deleteVoter,
  importVoters,
  exportVoters,
  exportResults,
  exportCandidates,
  getVoteHistory,
  getElections,
  startNewElection
} = require('../controllers/adminController');
const { protect, restrictToAdmin } = require('../middleware/authMiddleware');

router.post('/addCandidate', protect, restrictToAdmin, upload.single('symbol'), addCandidate);
router.put('/updateCandidate/:id', protect, restrictToAdmin, upload.single('symbol'), updateCandidate);
router.delete('/deleteCandidate/:id', protect, restrictToAdmin, deleteCandidate);
router.get('/results', protect, restrictToAdmin, getResults);
router.get('/settings', protect, restrictToAdmin, getSettings);
router.put('/settings', protect, restrictToAdmin, updateSettings);
router.get('/voters', protect, restrictToAdmin, getVoters);
router.post('/voters', protect, restrictToAdmin, addVoter);
router.put('/voters/:id', protect, restrictToAdmin, updateVoter);
router.delete('/voters/:id', protect, restrictToAdmin, deleteVoter);
router.post('/voters/import', protect, restrictToAdmin, importVoters);
router.get('/voters/export', protect, restrictToAdmin, exportVoters);
router.get('/results/export', protect, restrictToAdmin, exportResults);
router.get('/candidates/export', protect, restrictToAdmin, exportCandidates);
router.get('/turnout', protect, restrictToAdmin, getTurnout);
router.get('/vote-history', protect, restrictToAdmin, getVoteHistory);
router.get('/elections', protect, restrictToAdmin, getElections);
router.post('/start-new-election', protect, restrictToAdmin, startNewElection);

module.exports = router;

