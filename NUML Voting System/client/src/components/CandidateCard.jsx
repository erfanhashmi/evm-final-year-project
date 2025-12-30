import React from 'react';
import { motion } from 'framer-motion';
import { User, Building2, Vote } from 'lucide-react';
import HolographicButton from './HolographicButton';

const CandidateCard = ({ candidate, onVote, votingEnabled, disabled }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -10, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="glass-card p-6 hover:shadow-neon-blue transition-all duration-300 group"
    >
      {/* Candidate Symbol/Image */}
      <div className="mb-4 flex justify-center">
        <motion.div
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.5 }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-neonBlue to-neonPurple flex items-center justify-center overflow-hidden border-2 border-neonBlue shadow-neon-blue"
        >
          {candidate.symbol ? (
            <img
              src={candidate.symbol.startsWith('/uploads/') 
                ? `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5001'}${candidate.symbol}`
                : candidate.symbol}
              alt={candidate.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = '';
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <User className="w-12 h-12 text-white" />
          )}
        </motion.div>
      </div>

      {/* Candidate Info */}
      <div className="text-center mb-4">
        <h3 className="text-xl font-bold text-white mb-2 font-futuristic neon-text">
          {candidate.name}
        </h3>
        <div className="flex items-center justify-center text-gray-300 mb-2">
          <Building2 className="w-4 h-4 mr-2 text-neonCyan" />
          <p className="text-sm">{candidate.party}</p>
        </div>
      </div>

      {/* Vote Button */}
      {votingEnabled ? (
        <HolographicButton
          onClick={() => onVote(candidate)}
          disabled={disabled}
          variant="primary"
          className="w-full"
          size="md"
        >
          <Vote className="w-4 h-4 mr-2" />
          {disabled ? 'Vote Recorded' : 'Vote Now'}
        </HolographicButton>
      ) : (
        <HolographicButton
          disabled
          variant="outline"
          className="w-full"
          size="md"
        >
          Voting Disabled
        </HolographicButton>
      )}
    </motion.div>
  );
};

export default CandidateCard;
