const mongoose = require('mongoose');

const voteHistorySchema = new mongoose.Schema({
  voter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Voter',
    required: true
  },
  voterId: {
    type: String,
    required: true
  },
  voterName: {
    type: String,
    required: true
  },
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },
  candidateName: {
    type: String,
    required: true
  },
  candidateParty: {
    type: String,
    required: true
  },
  electionId: {
    type: String,
    default: 'default'
  }
}, {
  timestamps: true
});

// Index for faster queries
voteHistorySchema.index({ createdAt: -1 });
voteHistorySchema.index({ electionId: 1 });

module.exports = mongoose.model('VoteHistory', voteHistorySchema);

