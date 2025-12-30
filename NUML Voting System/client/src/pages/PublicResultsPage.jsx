import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
import LoaderOrb from '../components/LoaderOrb';
import { Trophy, Users, TrendingUp, AlertCircle, Lock } from 'lucide-react';
import { voterAPI } from '../services/api';
import toast from 'react-hot-toast';

const PublicResultsPage = () => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchResults = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
      const response = await fetch(`${API_URL}/results`);
      if (response.ok) {
        const data = await response.json();
        
        // Check if voting is still active
        if (data.votingActive) {
          setResults(null);
          return;
        }
        
        setResults(data.data);
      } else {
        throw new Error('Failed to fetch results');
      }
    } catch (error) {
      console.error('Failed to fetch results:', error);
      if (loading) {
        toast.error('Failed to load results');
      }
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center">
        <LoaderOrb size="lg" />
      </div>
    );
  }

  // Show message if voting is still active
  if (!results) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-12 max-w-2xl w-full text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-block mb-6"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Lock className="w-10 h-10 text-white" />
            </div>
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 font-futuristic neon-text">
            Voting in Progress
          </h1>
          <p className="text-xl text-gray-300 mb-6">
            Results will be available after voting ends.
          </p>
          <p className="text-gray-400">
            Please check back later or contact the administrator for more information.
          </p>
        </motion.div>
      </div>
    );
  }

  if (results && results.candidates && results.candidates.length === 0) {
    return (
      <div className="min-h-screen bg-darkBg py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-12 text-center">
            <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-300 text-lg">No results available yet.</p>
          </div>
        </div>
      </div>
    );
  }

  const chartData = results.candidates.map((candidate) => ({
    name: candidate.name,
    votes: candidate.votes,
    party: candidate.party,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-12">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto space-y-6"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-block mb-4"
            >
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center">
                <Trophy className="h-8 w-8 text-white" />
              </div>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 font-display">
              Election Results
            </h1>
            <p className="text-xl text-gray-600">Live results updated every 5 seconds</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="glass-card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium mb-1">Total Votes</p>
                      <p className="text-3xl font-bold text-blue-900">{results.totalVotes}</p>
                    </div>
                    <Users className="h-12 w-12 text-blue-600 opacity-50" />
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="glass-card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium mb-1">Candidates</p>
                      <p className="text-3xl font-bold text-green-900">{results.candidates.length}</p>
                    </div>
                    <TrendingUp className="h-12 w-12 text-green-600 opacity-50" />
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="glass-card bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-600 font-medium mb-1">Winner(s)</p>
                      <p className="text-3xl font-bold text-yellow-900">{results.winners.length}</p>
                    </div>
                    <Trophy className="h-12 w-12 text-yellow-600 opacity-50" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Winners Highlight */}
          {results.winners.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
            >
              <div className="glass-card bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200 shadow-lg">
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center">
                        <Trophy className="h-8 w-8 text-yellow-900" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-3">🏆 Winner(s)</h3>
                      <ul className="space-y-2">
                        {results.winners.map((winner, index) => (
                          <li key={index} className="text-lg text-gray-700">
                            <span className="font-bold text-yellow-700">{winner.name}</span> ({winner.party}) -{' '}
                            <span className="font-bold text-yellow-800">{winner.votes} votes</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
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
              transition={{ delay: 0.7 }}
            >
              <div className="glass-card">
                <div className="p-6 border-b border-glassBorder">
                  <h3 className="text-xl font-bold text-white font-futuristic">Votes by Candidate</h3>
                </div>
                <div className="p-6">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fill: '#6b7280' }} />
                      <YAxis tick={{ fill: '#6b7280' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="votes" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>

            {/* Pie Chart */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
            >
              <div className="glass-card">
                <div className="p-6 border-b border-glassBorder">
                  <h3 className="text-xl font-bold text-white font-futuristic">Vote Distribution</h3>
                </div>
                <div className="p-6">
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
                          backgroundColor: '#fff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Results Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <div className="glass-card">
              <div className="p-6 border-b border-glassBorder">
                <h3 className="text-xl font-bold text-white font-futuristic">Detailed Results</h3>
              </div>
              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Candidate
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Party
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Votes
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Percentage
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {results.candidates.map((candidate) => {
                        const percentage =
                          results.totalVotes > 0
                            ? ((candidate.votes / results.totalVotes) * 100).toFixed(2)
                            : 0;
                        return (
                          <tr key={candidate._id} className="hover:bg-gray-50 transition-colors">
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
                                <div className="text-sm font-medium text-gray-900">
                                  {candidate.name}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {candidate.party}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                              {candidate.votes}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <div className="flex items-center">
                                <span className="mr-2">{percentage}%</span>
                                <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                                  <div
                                    className="bg-blue-600 h-2 rounded-full"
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
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default PublicResultsPage;

