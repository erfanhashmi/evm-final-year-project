import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../services/api';
import HolographicButton from './HolographicButton';
import GlassModal from './GlassModal';
import LoaderOrb from './LoaderOrb';
import { RotateCcw, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const NewElection = () => {
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [options, setOptions] = useState({
    resetCandidates: false,
    resetVoters: false,
    resetVoteHistory: false
  });
  const navigate = useNavigate();

  const handleStartNewElection = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.startNewElection(options);
      toast.success(response.data.message || 'New election started successfully!');
      setShowConfirmModal(false);
      
      // Refresh the page after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start new election');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white font-futuristic neon-text mb-2">
          Start New Election
        </h1>
        <p className="text-gray-300">
          Reset the system and start a fresh election. Choose what to reset below.
        </p>
      </div>

      {/* Warning */}
      <div className="glass-card bg-yellow-400/10 border-yellow-400/30 p-6">
        <div className="flex items-start space-x-4">
          <AlertTriangle className="h-6 w-6 text-yellow-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-yellow-400 mb-2">⚠️ Important Warning</h3>
            <p className="text-gray-300 text-sm mb-2">
              Starting a new election will:
            </p>
            <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
              <li>Reset all candidate vote counts to zero</li>
              <li>Reset all voters' voting status (allow them to vote again)</li>
              <li>Enable voting automatically</li>
            </ul>
            <p className="text-yellow-400 text-sm mt-3 font-semibold">
              This action cannot be undone. Make sure you have exported all necessary data before proceeding.
            </p>
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="glass-card p-6 space-y-6">
        <h3 className="text-xl font-bold text-white font-futuristic mb-4">
          Reset Options
        </h3>

        {/* Reset Candidates */}
        <div className="flex items-start space-x-4 p-4 rounded-lg border border-glassBorder hover:bg-glass/30 transition-colors">
          <input
            type="checkbox"
            id="resetCandidates"
            checked={options.resetCandidates}
            onChange={(e) => setOptions({ ...options, resetCandidates: e.target.checked })}
            className="mt-1 h-5 w-5 text-neonBlue focus:ring-neonBlue border-glassBorder rounded"
          />
          <div className="flex-1">
            <label htmlFor="resetCandidates" className="text-white font-semibold cursor-pointer">
              Delete All Candidates
            </label>
            <p className="text-sm text-gray-400 mt-1">
              If checked, all candidates will be permanently deleted. If unchecked, candidates will be kept but vote counts reset to zero.
            </p>
          </div>
        </div>

        {/* Reset Voters */}
        <div className="flex items-start space-x-4 p-4 rounded-lg border border-glassBorder hover:bg-glass/30 transition-colors">
          <input
            type="checkbox"
            id="resetVoters"
            checked={options.resetVoters}
            onChange={(e) => setOptions({ ...options, resetVoters: e.target.checked })}
            className="mt-1 h-5 w-5 text-neonBlue focus:ring-neonBlue border-glassBorder rounded"
          />
          <div className="flex-1">
            <label htmlFor="resetVoters" className="text-white font-semibold cursor-pointer">
              Delete All Voters
            </label>
            <p className="text-sm text-gray-400 mt-1">
              If checked, all voters will be permanently deleted. If unchecked, voters will be kept but their voting status will be reset.
            </p>
          </div>
        </div>

        {/* Reset Vote History */}
        <div className="flex items-start space-x-4 p-4 rounded-lg border border-glassBorder hover:bg-glass/30 transition-colors">
          <input
            type="checkbox"
            id="resetVoteHistory"
            checked={options.resetVoteHistory}
            onChange={(e) => setOptions({ ...options, resetVoteHistory: e.target.checked })}
            className="mt-1 h-5 w-5 text-neonBlue focus:ring-neonBlue border-glassBorder rounded"
          />
          <div className="flex-1">
            <label htmlFor="resetVoteHistory" className="text-white font-semibold cursor-pointer">
              Delete Vote History
            </label>
            <p className="text-sm text-gray-400 mt-1">
              If checked, all vote history records will be permanently deleted. This will remove all historical voting data.
            </p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="glass-card p-6 bg-neonBlue/10 border-neonBlue/30">
        <h3 className="text-lg font-semibold text-white mb-3 font-futuristic">
          What Will Happen:
        </h3>
        <ul className="space-y-2 text-sm text-gray-300">
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
            All candidate votes will be reset to zero
          </li>
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
            All voters will be able to vote again
          </li>
          {options.resetCandidates && (
            <li className="flex items-center">
              <XCircle className="h-4 w-4 text-red-400 mr-2" />
              All candidates will be deleted
            </li>
          )}
          {options.resetVoters && (
            <li className="flex items-center">
              <XCircle className="h-4 w-4 text-red-400 mr-2" />
              All voters will be deleted
            </li>
          )}
          {options.resetVoteHistory && (
            <li className="flex items-center">
              <XCircle className="h-4 w-4 text-red-400 mr-2" />
              All vote history will be deleted
            </li>
          )}
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
            Voting will be automatically enabled
          </li>
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
            A new election ID will be generated
          </li>
        </ul>
      </div>

      {/* Action Button */}
      <div className="flex justify-center">
        <HolographicButton
          onClick={() => setShowConfirmModal(true)}
          variant="danger"
          size="lg"
          className="group"
        >
          <RotateCcw className="h-5 w-5 mr-2 group-hover:rotate-180 transition-transform duration-500" />
          Start New Election
        </HolographicButton>
      </div>

      {/* Confirmation Modal */}
      <GlassModal
        isOpen={showConfirmModal}
        onClose={() => !loading && setShowConfirmModal(false)}
        title="Confirm New Election"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you absolutely sure you want to start a new election? This action cannot be undone.
          </p>
          
          {(options.resetCandidates || options.resetVoters || options.resetVoteHistory) && (
            <div className="glass-card bg-red-400/10 border-red-400/30 p-4">
              <p className="text-red-400 text-sm font-semibold mb-2">⚠️ Data will be permanently deleted:</p>
              <ul className="text-sm text-gray-300 space-y-1">
                {options.resetCandidates && <li>• All candidates</li>}
                {options.resetVoters && <li>• All voters</li>}
                {options.resetVoteHistory && <li>• All vote history</li>}
              </ul>
            </div>
          )}

          <div className="flex space-x-4 pt-4">
            <HolographicButton
              onClick={() => setShowConfirmModal(false)}
              variant="outline"
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </HolographicButton>
            <HolographicButton
              onClick={handleStartNewElection}
              variant="danger"
              className="flex-1"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderOrb size="sm" />
                  <span className="ml-2">Starting...</span>
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Confirm & Start
                </>
              )}
            </HolographicButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
};

export default NewElection;

