const mongoose = require('mongoose');

const electionSettingsSchema = new mongoose.Schema({
  votingEnabled: {
    type: Boolean,
    default: true
  },
  votingStartTime: {
    type: Date,
    default: Date.now
  },
  votingEndTime: {
    type: Date
  },
  electionName: {
    type: String,
    default: 'Election'
  },
  electionId: {
    type: String,
    default: () => `election_${Date.now()}`
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
electionSettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('ElectionSettings', electionSettingsSchema);

