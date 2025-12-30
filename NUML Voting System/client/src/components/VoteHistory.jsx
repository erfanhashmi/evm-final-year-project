import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../services/api';
import LoaderOrb from './LoaderOrb';
import HolographicButton from './HolographicButton';
import { History, User, Vote, Calendar, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const VoteHistory = () => {
  const [voteHistory, setVoteHistory] = useState([]);
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedElection, setSelectedElection] = useState('all');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchElections();
  }, []);

  useEffect(() => {
    fetchVoteHistory();
  }, [selectedElection, pagination.page]);

  const fetchElections = async () => {
    try {
      const response = await adminAPI.getElections();
      setElections(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch elections');
    }
  };

  const fetchVoteHistory = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getVoteHistory(
        pagination.page,
        pagination.limit,
        selectedElection
      );
      setVoteHistory(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch vote history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination({ ...pagination, page: newPage });
    }
  };

  if (loading && voteHistory.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoaderOrb size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white font-futuristic neon-text mb-2">
            Vote History
          </h1>
          <p className="text-gray-300">View all votes cast in the system</p>
        </div>

        {/* Election Filter */}
        <div className="flex items-center gap-3">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={selectedElection}
            onChange={(e) => {
              setSelectedElection(e.target.value);
              setPagination({ ...pagination, page: 1 });
            }}
            className="px-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-neonBlue"
          >
            <option value="all">All Elections</option>
            {elections.map((election) => (
              <option key={election.electionId} value={election.electionId}>
                {election.isCurrent ? '⭐ ' : ''}
                {election.electionId} ({election.voteCount} votes)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Total Votes</p>
              <p className="text-2xl font-bold text-white">{pagination.total}</p>
            </div>
            <History className="h-8 w-8 text-neonBlue" />
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Current Page</p>
              <p className="text-2xl font-bold text-white">{pagination.page}</p>
            </div>
            <Vote className="h-8 w-8 text-neonPurple" />
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Total Pages</p>
              <p className="text-2xl font-bold text-white">{pagination.pages}</p>
            </div>
            <Calendar className="h-8 w-8 text-neonCyan" />
          </div>
        </div>
      </div>

      {/* Vote History Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-glass/50 border-b border-glassBorder">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Voter
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Candidate
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Party
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Election ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Date & Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glassBorder">
              {voteHistory.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                    No vote history found
                  </td>
                </tr>
              ) : (
                voteHistory.map((vote, index) => (
                  <motion.tr
                    key={vote._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-glass/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="h-4 w-4 text-neonCyan mr-2" />
                        <div>
                          <p className="text-sm font-medium text-white">{vote.voterName}</p>
                          <p className="text-xs text-gray-400">{vote.voterId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-white">{vote.candidateName}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-300">{vote.candidateParty}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-xs text-gray-400 font-mono">{vote.electionId}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {formatDate(vote.createdAt)}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="px-6 py-4 border-t border-glassBorder flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} votes
            </div>
            <div className="flex items-center gap-2">
              <HolographicButton
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                variant="outline"
                size="sm"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </HolographicButton>
              <span className="text-sm text-gray-300 px-3">
                Page {pagination.page} of {pagination.pages}
              </span>
              <HolographicButton
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                variant="outline"
                size="sm"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </HolographicButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoteHistory;

