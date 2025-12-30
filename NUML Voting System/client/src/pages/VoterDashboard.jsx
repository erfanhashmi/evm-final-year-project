import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { voterAPI } from '../services/api';
import CandidateCard from '../components/CandidateCard';
import GlassModal from '../components/GlassModal';
import LoaderOrb from '../components/LoaderOrb';
import HolographicButton from '../components/HolographicButton';
import { Vote, Lock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const VoterDashboard = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [votingEnabled, setVotingEnabled] = useState(true);
  const [electionName, setElectionName] = useState('Election');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [voting, setVoting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.hasVoted) {
      navigate('/already-voted');
      return;
    }
    fetchCandidates();
  }, [user, navigate]);

  const fetchCandidates = async () => {
    try {
      const response = await voterAPI.getCandidates();
      setCandidates(response.data.data);
      setVotingEnabled(response.data.votingEnabled !== false);
      setElectionName(response.data.electionName || 'Election');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleVoteClick = (candidate) => {
    setSelectedCandidate(candidate);
  };

  const handleConfirmVote = async () => {
    if (!selectedCandidate) return;

    setVoting(true);
    try {
      await voterAPI.castVote(selectedCandidate._id);
      toast.success('Vote cast successfully!');
      setSelectedCandidate(null);
      navigate('/vote-success');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cast vote');
      setSelectedCandidate(null);
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-darkBg">
        <LoaderOrb size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-darkBg py-20 px-4">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-block mb-4"
            >
              <div className={`w-16 h-16 ${votingEnabled ? 'bg-gradient-to-br from-neonBlue to-neonPurple' : 'bg-gray-600'} rounded-2xl flex items-center justify-center shadow-neon-blue`}>
                {votingEnabled ? (
                  <Vote className="h-8 w-8 text-white" />
                ) : (
                  <Lock className="h-8 w-8 text-white" />
                )}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-3"
            >
              <p className="text-lg text-neonCyan font-semibold font-futuristic">
                {electionName}
              </p>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 font-futuristic neon-text">
              {votingEnabled ? 'Cast Your Vote' : 'View Candidates'}
            </h1>
            <p className="text-xl text-gray-300">
              Welcome, <span className="font-semibold text-neonBlue">{user?.name}</span>.
              {votingEnabled ? (
                ' Please select a candidate to vote for.'
              ) : (
                ' Voting is currently disabled. You can view the candidates below.'
              )}
            </p>
            {!votingEnabled && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-4 inline-block"
              >
                <div className="glass-card border-l-4 border-yellow-400 p-4 rounded">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-yellow-400 mr-3" />
                    <p className="text-sm text-yellow-300">
                      <strong>Notice:</strong> Voting is currently disabled by the administrator.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Candidates Grid */}
          {candidates.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No candidates available yet.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {candidates.map((candidate, index) => (
                <motion.div
                  key={candidate._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <CandidateCard
                    candidate={candidate}
                    onVote={handleVoteClick}
                    votingEnabled={votingEnabled}
                    disabled={false}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Vote Confirmation Modal */}
      <GlassModal
        isOpen={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        title="Confirm Your Vote"
      >
        {selectedCandidate && (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-gray-300 mb-4">
                You are about to vote for:
              </p>
              <div className="glass-card p-6 mb-4">
                <h3 className="text-2xl font-bold text-white mb-2 font-futuristic">
                  {selectedCandidate.name}
                </h3>
                <p className="text-neonCyan">{selectedCandidate.party}</p>
              </div>
              <p className="text-sm text-gray-400">
                This action cannot be undone. Are you sure?
              </p>
            </div>
            <div className="flex gap-4">
              <HolographicButton
                onClick={() => setSelectedCandidate(null)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </HolographicButton>
              <HolographicButton
                onClick={handleConfirmVote}
                variant="primary"
                className="flex-1"
                disabled={voting}
              >
                {voting ? (
                  <>
                    <LoaderOrb size="sm" />
                    <span className="ml-2">Casting Vote...</span>
                  </>
                ) : (
                  'Confirm Vote'
                )}
              </HolographicButton>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
};

export default VoterDashboard;
