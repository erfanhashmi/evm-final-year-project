import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { adminAPI } from '../services/api';
import LoaderOrb from './LoaderOrb';
import { Users, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const TurnoutStats = () => {
  const [turnout, setTurnout] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTurnout();
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchTurnout, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchTurnout = async () => {
    try {
      const response = await adminAPI.getTurnout();
      setTurnout(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch turnout statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoaderOrb size="lg" />
      </div>
    );
  }

  if (!turnout) {
    return (
      <div className="glass-card p-12 text-center">
        <p className="text-gray-300">No turnout data available</p>
      </div>
    );
  }

  const chartData = [
    { name: 'Voted', value: turnout.votedCount, color: '#00B7FF' },
    { name: 'Not Voted', value: turnout.notVotedCount, color: '#7C3AED' },
  ];

  const COLORS = ['#00B7FF', '#7C3AED'];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Voters</p>
              <p className="text-3xl font-bold text-white font-futuristic">{turnout.totalVoters}</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-neonBlue/20 flex items-center justify-center">
              <Users className="h-6 w-6 text-neonBlue" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Votes Cast</p>
              <p className="text-3xl font-bold text-green-400 font-futuristic">{turnout.votedCount}</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-400/20 flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-400" />
            </div>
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
              <p className="text-gray-400 text-sm mb-1">Turnout Rate</p>
              <p className="text-3xl font-bold text-neonPurple font-futuristic">
                {turnout.turnoutPercentage}%
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-neonPurple/20 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-neonPurple" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Donut Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6"
      >
        <h3 className="text-xl font-bold text-white font-futuristic mb-6 text-center">
          Turnout Visualization
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(3, 0, 20, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#fff',
              }}
            />
            <Legend
              wrapperStyle={{ color: '#E5E7EB' }}
              iconType="circle"
            />
          </PieChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default TurnoutStats;

