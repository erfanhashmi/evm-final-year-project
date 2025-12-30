const Candidate = require('../models/Candidate');
const Voter = require('../models/Voter');
const ElectionSettings = require('../models/ElectionSettings');

// @desc    Get all candidates
// @route   GET /api/voters/candidates
// @access  Private (Voter)
exports.getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ name: 1 });
    const settings = await ElectionSettings.getSettings();

    res.status(200).json({
      success: true,
      count: candidates.length,
      data: candidates,
      votingEnabled: settings.votingEnabled,
      electionName: settings.electionName || 'Election'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Cast vote
// @route   POST /api/voters/vote/:candidateId
// @access  Private (Voter)
exports.castVote = async (req, res) => {
  try {
    // Check if voting is enabled
    const settings = await ElectionSettings.getSettings();
    
    if (!settings.votingEnabled) {
      return res.status(403).json({
        success: false,
        message: 'Voting is currently disabled. Please contact the administrator.'
      });
    }

    const { candidateId } = req.params;
    const voterId = req.user._id;

    // Check if voter has already voted
    const voter = await Voter.findById(voterId);

    if (voter.hasVoted) {
      return res.status(403).json({
        success: false,
        message: 'You have already voted. You cannot vote again.'
      });
    }

    // Check if candidate exists
    const candidate = await Candidate.findById(candidateId);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    // Update candidate votes
    candidate.votes += 1;
    await candidate.save();

    // Mark voter as voted and save candidate reference
    voter.hasVoted = true;
    voter.votedFor = candidateId;
    await voter.save();

    // Record vote in history
    const electionSettings = await ElectionSettings.getSettings();
    await VoteHistory.create({
      voter: voter._id,
      voterId: voter.voterId,
      voterName: voter.name,
      candidate: candidate._id,
      candidateName: candidate.name,
      candidateParty: candidate.party,
      electionId: electionSettings.electionId || 'default'
    });

    res.status(200).json({
      success: true,
      message: 'Vote cast successfully',
      data: {
        candidate: {
          id: candidate._id,
          name: candidate.name,
          party: candidate.party
        }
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

