import React from 'react';

const VoteModal = ({ candidate, onConfirm, onCancel }) => {
  if (!candidate) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Confirm Your Vote
        </h2>
        <div className="mb-6">
          <p className="text-gray-600 mb-2">You are about to vote for:</p>
          <div className="bg-gray-50 p-4 rounded">
            <p className="text-xl font-semibold text-gray-800">
              {candidate.name}
            </p>
            <p className="text-gray-600">{candidate.party}</p>
          </div>
          <p className="text-sm text-red-600 mt-4">
            ⚠️ Once you confirm, you cannot change your vote.
          </p>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Confirm Vote
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoteModal;

