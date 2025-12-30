import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Trophy, Users, TrendingUp, AlertCircle, Download } from 'lucide-react';
import HolographicButton from '../components/HolographicButton';
import LoaderOrb from '../components/LoaderOrb';
import toast from 'react-hot-toast';

const ResultsPage = () => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [votingActive, setVotingActive] = useState(false);

  const fetchResults = async () => {
    try {
      const response = await adminAPI.getResults();
      setResults(response.data.data);
      setVotingActive(response.data.data?.votingActive || false);
    } catch (error) {
      console.error('Failed to fetch results:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  const handleExport = async () => {
    try {
      const response = await adminAPI.exportResults();
      
      // For CSV, response.data is already a blob
      const blob = response.data instanceof Blob ? response.data : new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `results_${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Results exported successfully!');
    } catch (error) {
      toast.error('Failed to export results');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderOrb size="lg" />
      </div>
    );
  }

  if (!results || results.candidates.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-300 text-lg">No results available yet.</p>
      </div>
    );
  }

  const chartData = results.candidates.map((candidate) => ({
    name: candidate.name,
    votes: candidate.votes,
    party: candidate.party,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white font-futuristic neon-text mb-2">Election Results</h1>
          <p className="text-gray-300">Live results updated every 5 seconds</p>
          {votingActive && (
            <div className="mt-2 glass-card bg-yellow-400/10 border-yellow-400/30 p-3 rounded-lg">
              <p className="text-yellow-400 text-sm">
                ⚠️ Voting is still active. Results are hidden from public view.
              </p>
            </div>
          )}
        </div>
        <HolographicButton
          onClick={handleExport}
          variant="outline"
          size="md"
          className="group"
        >
          <Download className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
          Export CSV
        </HolographicButton>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 font-medium mb-1">Total Votes</p>
              <p className="text-3xl font-bold text-white font-futuristic">{results.totalVotes}</p>
            </div>
            <Users className="h-12 w-12 text-neonBlue opacity-50" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 font-medium mb-1">Candidates</p>
              <p className="text-3xl font-bold text-white font-futuristic">{results.candidates.length}</p>
            </div>
            <TrendingUp className="h-12 w-12 text-green-400 opacity-50" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 font-medium mb-1">Winner(s)</p>
              <p className="text-3xl font-bold text-white font-futuristic">{results.winners.length}</p>
            </div>
            <Trophy className="h-12 w-12 text-yellow-400 opacity-50" />
          </div>
        </motion.div>
      </div>

      {/* Winners */}
      {results.winners.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card bg-yellow-400/10 border-yellow-400/30 p-6"
        >
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center">
                <Trophy className="h-6 w-6 text-yellow-900" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white font-futuristic mb-2">🏆 Winner(s)</h3>
              <ul className="space-y-2">
                {results.winners.map((winner, index) => (
                  <li key={index} className="text-gray-300">
                    <span className="font-semibold text-white">{winner.name}</span> ({winner.party}) -{' '}
                    <span className="font-bold text-yellow-400">{winner.votes} votes</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h3 className="text-xl font-bold text-white font-futuristic mb-4">Votes by Candidate</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#E5E7EB' }} />
              <YAxis tick={{ fill: '#E5E7EB' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(3, 0, 20, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '0.5rem',
                  color: '#fff',
                }}
              />
              <Legend wrapperStyle={{ color: '#E5E7EB' }} />
              <Bar dataKey="votes" fill="#00B7FF" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6"
        >
          <h3 className="text-xl font-bold text-white font-futuristic mb-4">Vote Distribution</h3>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="votes"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(3, 0, 20, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '0.5rem',
                  color: '#fff',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Results Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass-card overflow-hidden"
      >
        <div className="p-6 border-b border-glassBorder">
          <h3 className="text-xl font-bold text-white font-futuristic">Detailed Results</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-glassBorder">
            <thead className="bg-glass/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Candidate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Party
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Votes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Percentage
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glassBorder">
              {results.candidates.map((candidate) => {
                const percentage =
                  results.totalVotes > 0
                    ? ((candidate.votes / results.totalVotes) * 100).toFixed(2)
                    : 0;
                return (
                  <tr key={candidate._id} className="hover:bg-glass/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {candidate.symbol && (
                          <img
                            src={candidate.symbol.startsWith('/uploads/') 
                              ? `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5001'}${candidate.symbol}`
                              : candidate.symbol}
                            alt={candidate.name}
                            className="w-10 h-10 object-contain rounded mr-3"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/40?text=Symbol';
                            }}
                          />
                        )}
                        <div className="text-sm font-medium text-white">
                          {candidate.name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {candidate.party}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-neonBlue">
                      {candidate.votes}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      <div className="flex items-center">
                        <span className="mr-2">{percentage}%</span>
                        <div className="flex-1 bg-gray-700 rounded-full h-2 max-w-[100px]">
                          <div
                            className="bg-neonBlue h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ResultsPage;
