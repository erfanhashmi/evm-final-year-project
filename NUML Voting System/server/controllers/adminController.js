const Candidate = require('../models/Candidate');
const Voter = require('../models/Voter');
const ElectionSettings = require('../models/ElectionSettings');
const VoteHistory = require('../models/VoteHistory');
const path = require('path');
const fs = require('fs');

// @desc    Add candidate
// @route   POST /api/admin/addCandidate
// @access  Private (Admin)
exports.addCandidate = async (req, res) => {
  try {
    const { name, party } = req.body;
    let symbol = '';

    // Handle file upload
    if (req.file) {
      // File uploaded - use the file path
      symbol = `/uploads/candidates/${req.file.filename}`;
    } else if (req.body.symbol) {
      // URL provided (for backward compatibility)
      symbol = req.body.symbol;
    }

    if (!name || !party || !symbol) {
      // If file was uploaded but validation failed, delete it
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'Please provide name, party, and symbol (image upload or URL)'
      });
    }

    const candidate = await Candidate.create({
      name,
      party,
      symbol
    });

    res.status(201).json({
      success: true,
      message: 'Candidate added successfully',
      data: candidate
    });
  } catch (error) {
    // Delete uploaded file if candidate creation fails
    if (req.file) {
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (fileError) {
        console.error('Error deleting uploaded file:', fileError.message);
      }
    }
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update candidate
// @route   PUT /api/admin/updateCandidate/:id
// @access  Private (Admin)
exports.updateCandidate = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, party } = req.body;
    let symbol = null;

    const candidate = await Candidate.findById(id);

    if (!candidate) {
      // Delete uploaded file if candidate not found
      if (req.file) {
        try {
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
        } catch (fileError) {
          console.error('Error deleting uploaded file:', fileError.message);
        }
      }
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    // Handle file upload
    if (req.file) {
      // Delete old file if it exists and is a local upload
      if (candidate.symbol && candidate.symbol.startsWith('/uploads/')) {
        try {
          const oldFilePath = path.join(__dirname, '..', candidate.symbol);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        } catch (fileError) {
          // Ignore file deletion errors
          console.error('Error deleting old candidate image file:', fileError.message);
        }
      }
      // Use new uploaded file
      symbol = `/uploads/candidates/${req.file.filename}`;
    } else if (req.body.symbol !== undefined) {
      // URL provided or symbol field sent
      symbol = req.body.symbol;
    }

    if (name) candidate.name = name;
    if (party) candidate.party = party;
    if (symbol !== null) candidate.symbol = symbol;

    await candidate.save();

    res.status(200).json({
      success: true,
      message: 'Candidate updated successfully',
      data: candidate
    });
  } catch (error) {
    // Delete uploaded file if update fails
    if (req.file) {
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (fileError) {
        console.error('Error deleting uploaded file:', fileError.message);
      }
    }
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete candidate
// @route   DELETE /api/admin/deleteCandidate/:id
// @access  Private (Admin)
exports.deleteCandidate = async (req, res) => {
  try {
    const { id } = req.params;

    const candidate = await Candidate.findById(id);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    // Delete associated image file if it's an uploaded file
    if (candidate.symbol && candidate.symbol.startsWith('/uploads/')) {
      try {
        const filePath = path.join(__dirname, '..', candidate.symbol);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (fileError) {
        // Ignore file deletion errors - log but don't fail candidate deletion
        console.error('Error deleting candidate image file:', fileError.message);
      }
    }

    await candidate.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Candidate deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get results (Admin can always see results)
// @route   GET /api/admin/results
// @access  Private (Admin)
exports.getResults = async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ votes: -1 });

    const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);

    // Find winner(s) - handle ties
    const maxVotes = candidates.length > 0 ? candidates[0].votes : 0;
    const winners = candidates.filter(c => c.votes === maxVotes && maxVotes > 0);

    // Get voting status for admin info
    const settings = await ElectionSettings.getSettings();

    res.status(200).json({
      success: true,
      data: {
        candidates,
        totalVotes,
        winners: winners.map(w => ({
          id: w._id,
          name: w.name,
          party: w.party,
          votes: w.votes
        })),
        votingActive: settings.votingEnabled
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

// @desc    Get election settings
// @route   GET /api/admin/settings
// @access  Private (Admin)
exports.getSettings = async (req, res) => {
  try {
    const settings = await ElectionSettings.getSettings();
    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update election settings
// @route   PUT /api/admin/settings
// @access  Private (Admin)
exports.updateSettings = async (req, res) => {
  try {
    const { votingEnabled, votingStartTime, votingEndTime, electionName } = req.body;
    const settings = await ElectionSettings.getSettings();

    if (votingEnabled !== undefined) settings.votingEnabled = votingEnabled;
    if (votingStartTime) settings.votingStartTime = new Date(votingStartTime);
    if (votingEndTime) settings.votingEndTime = new Date(votingEndTime);
    if (electionName) settings.electionName = electionName;

    await settings.save();

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all voters
// @route   GET /api/admin/voters
// @access  Private (Admin)
exports.getVoters = async (req, res) => {
  try {
    const voters = await Voter.find()
      .select('-password')
      .populate('votedFor', 'name party')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: voters.length,
      data: voters
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get turnout statistics
// @route   GET /api/admin/turnout
// @access  Private (Admin)
exports.getTurnout = async (req, res) => {
  try {
    const totalVoters = await Voter.countDocuments();
    const votedCount = await Voter.countDocuments({ hasVoted: true });
    const notVotedCount = totalVoters - votedCount;
    const turnoutPercentage = totalVoters > 0 ? ((votedCount / totalVoters) * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalVoters,
        votedCount,
        notVotedCount,
        turnoutPercentage: parseFloat(turnoutPercentage)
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

// @desc    Add new voter (Admin only)
// @route   POST /api/admin/voters
// @access  Private (Admin)
exports.addVoter = async (req, res) => {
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

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const voter = await Voter.create({
      voterId,
      name,
      password
    });

    // Remove password from response
    const voterResponse = voter.toObject();
    delete voterResponse.password;

    res.status(201).json({
      success: true,
      message: 'Voter added successfully',
      data: voterResponse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Import voters from CSV
// @route   POST /api/admin/voters/import
// @access  Private (Admin)
exports.importVoters = async (req, res) => {
  try {
    const { voters } = req.body; // Array of {voterId, name, password}

    if (!Array.isArray(voters) || voters.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of voters'
      });
    }

    const results = {
      success: [],
      failed: [],
      skipped: []
    };

    for (const voterData of voters) {
      const { voterId, name, password } = voterData;

      if (!voterId || !name || !password) {
        results.failed.push({
          voterId: voterId || 'N/A',
          reason: 'Missing required fields (voterId, name, password)'
        });
        continue;
      }

      if (password.length < 6) {
        results.failed.push({
          voterId,
          reason: 'Password must be at least 6 characters long'
        });
        continue;
      }

      try {
        // Check if voter already exists
        const existingVoter = await Voter.findOne({ voterId });
        if (existingVoter) {
          results.skipped.push({
            voterId,
            reason: 'Voter ID already exists'
          });
          continue;
        }

        const voter = await Voter.create({
          voterId,
          name,
          password
        });

        results.success.push({
          voterId: voter.voterId,
          name: voter.name
        });
      } catch (error) {
        results.failed.push({
          voterId,
          reason: error.message
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Import completed: ${results.success.length} added, ${results.skipped.length} skipped, ${results.failed.length} failed`,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update voter
// @route   PUT /api/admin/voters/:id
// @access  Private (Admin)
exports.updateVoter = async (req, res) => {
  try {
    const { id } = req.params;
    const { voterId, name, password } = req.body;

    const voter = await Voter.findById(id);

    if (!voter) {
      return res.status(404).json({
        success: false,
        message: 'Voter not found'
      });
    }

    // Check if voterId is being changed and if it already exists
    if (voterId && voterId !== voter.voterId) {
      const existingVoter = await Voter.findOne({ voterId });
      if (existingVoter) {
        return res.status(400).json({
          success: false,
          message: 'Voter ID already exists'
        });
      }
      voter.voterId = voterId;
    }

    if (name) voter.name = name;
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long'
        });
      }
      voter.password = password; // Will be hashed by pre-save hook
    }

    await voter.save();

    // Remove password from response
    const voterResponse = voter.toObject();
    delete voterResponse.password;

    res.status(200).json({
      success: true,
      message: 'Voter updated successfully',
      data: voterResponse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete voter
// @route   DELETE /api/admin/voters/:id
// @access  Private (Admin)
exports.deleteVoter = async (req, res) => {
  try {
    const { id } = req.params;

    const voter = await Voter.findById(id);

    if (!voter) {
      return res.status(404).json({
        success: false,
        message: 'Voter not found'
      });
    }

    await voter.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Voter deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Export voters to CSV
// @route   GET /api/admin/voters/export
// @access  Private (Admin)
exports.exportVoters = async (req, res) => {
  try {
    const voters = await Voter.find()
      .select('-password')
      .populate('votedFor', 'name party')
      .sort({ createdAt: -1 });

    // Generate CSV
    const csvHeader = 'Voter ID,Name,Has Voted,Voted For,Party,Registered At\n';
    const csvRows = voters.map(voter => {
      const votedFor = voter.votedFor ? voter.votedFor.name : '';
      const party = voter.votedFor ? voter.votedFor.party : '';
      const registeredAt = voter.createdAt ? new Date(voter.createdAt).toISOString() : '';
      return `${voter.voterId},"${voter.name}",${voter.hasVoted},"${votedFor}","${party}",${registeredAt}`;
    }).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=voters_${Date.now()}.csv`);
    res.send(csvHeader + csvRows);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Export results to CSV
// @route   GET /api/admin/results/export
// @access  Private (Admin)
exports.exportResults = async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ votes: -1 });
    const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
    const maxVotes = candidates.length > 0 ? candidates[0].votes : 0;
    const winners = candidates.filter(c => c.votes === maxVotes && maxVotes > 0);

    // Generate CSV
    const csvHeader = 'Candidate Name,Party,Votes,Percentage,Is Winner\n';
    const csvRows = candidates.map(candidate => {
      const percentage = totalVotes > 0 ? ((candidate.votes / totalVotes) * 100).toFixed(2) : '0.00';
      const isWinner = winners.some(w => w._id.toString() === candidate._id.toString()) ? 'Yes' : 'No';
      return `"${candidate.name}","${candidate.party}",${candidate.votes},${percentage},${isWinner}`;
    }).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=results_${Date.now()}.csv`);
    res.send(csvHeader + csvRows);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Export candidates to CSV
// @route   GET /api/admin/candidates/export
// @access  Private (Admin)
exports.exportCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ name: 1 });

    // Generate CSV
    const csvHeader = 'Candidate Name,Party,Symbol URL,Votes\n';
    const csvRows = candidates.map(candidate => {
      return `"${candidate.name}","${candidate.party}","${candidate.symbol}",${candidate.votes}`;
    }).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=candidates_${Date.now()}.csv`);
    res.send(csvHeader + csvRows);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get vote history
// @route   GET /api/admin/vote-history
// @access  Private (Admin)
exports.getVoteHistory = async (req, res) => {
  try {
    const { page = 1, limit = 50, electionId } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (electionId && electionId !== 'all') {
      query.electionId = electionId;
    }

    const voteHistory = await VoteHistory.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('voter', 'voterId name')
      .populate('candidate', 'name party symbol');

    const total = await VoteHistory.countDocuments(query);

    res.status(200).json({
      success: true,
      data: voteHistory,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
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

// @desc    Get all election IDs
// @route   GET /api/admin/elections
// @access  Private (Admin)
exports.getElections = async (req, res) => {
  try {
    const elections = await VoteHistory.distinct('electionId');
    const settings = await ElectionSettings.getSettings();

    // Get stats for each election
    const electionStats = await Promise.all(
      elections.map(async (electionId) => {
        const voteCount = await VoteHistory.countDocuments({ electionId });
        const firstVote = await VoteHistory.findOne({ electionId }).sort({ createdAt: 1 });
        const lastVote = await VoteHistory.findOne({ electionId }).sort({ createdAt: -1 });

        return {
          electionId,
          voteCount,
          startDate: firstVote?.createdAt || null,
          endDate: lastVote?.createdAt || null,
          isCurrent: electionId === settings.electionId
        };
      })
    );

    res.status(200).json({
      success: true,
      data: electionStats.sort((a, b) => {
        if (a.isCurrent) return -1;
        if (b.isCurrent) return 1;
        return new Date(b.startDate || 0) - new Date(a.startDate || 0);
      })
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Start new election
// @route   POST /api/admin/start-new-election
// @access  Private (Admin)
exports.startNewElection = async (req, res) => {
  try {
    const { resetCandidates = false, resetVoters = false, resetVoteHistory = false } = req.body;

    // Get current settings
    const settings = await ElectionSettings.getSettings();

    // Generate new election ID
    const newElectionId = `election_${Date.now()}`;

    // Reset candidate votes
    await Candidate.updateMany({}, { $set: { votes: 0 } });

    // Reset voter voting status
    await Voter.updateMany({}, { 
      $set: { 
        hasVoted: false,
        votedFor: null
      } 
    });

    // Optionally delete candidates
    if (resetCandidates) {
      await Candidate.deleteMany({});
    }

    // Optionally delete voters
    if (resetVoters) {
      await Voter.deleteMany({});
    }

    // Optionally delete vote history
    if (resetVoteHistory) {
      await VoteHistory.deleteMany({});
    }

    // Update election settings
    settings.votingEnabled = true;
    settings.electionId = newElectionId;
    settings.votingStartTime = new Date();
    settings.votingEndTime = null;
    await settings.save();

    res.status(200).json({
      success: true,
      message: 'New election started successfully',
      data: {
        electionId: newElectionId,
        votingEnabled: true,
        resetCandidates,
        resetVoters,
        resetVoteHistory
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

