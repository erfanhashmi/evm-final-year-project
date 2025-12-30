import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Vote, Lock, User, LogIn } from 'lucide-react';
import HolographicButton from '../components/HolographicButton';
import LoaderOrb from '../components/LoaderOrb';
import VoiceNarrator from '../components/VoiceNarrator';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [voterId, setVoterId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('voter');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/admin-login') {
      setRole('admin');
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(voterId, password, role);

    if (result.success) {
      toast.success(`Welcome back, ${result.user?.name || result.user?.username}!`);
      if (role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        if (result.user?.hasVoted) {
          navigate('/already-voted');
        } else {
          navigate('/voter-dashboard');
        }
      }
    } else {
      toast.error(result.message || 'Login failed');
    }

    setLoading(false);
  };

  const isAdmin = role === 'admin';

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-darkBg via-purple-900/20 to-darkBg" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="glass-card p-8 md:p-12 max-w-md w-full relative z-10"
      >
        <VoiceNarrator 
          text={isAdmin ? "Admin access portal. Please enter your credentials." : "Welcome voter. Please login to cast your vote."}
          enabled={!loading}
        />

        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-block mb-4"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-neonBlue to-neonPurple flex items-center justify-center shadow-neon-blue">
              <LogIn className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl md:text-4xl font-bold text-white mb-2 font-futuristic neon-text"
          >
            {isAdmin ? 'Admin Console' : 'Voter Login'}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-gray-400"
          >
            {isAdmin ? 'Secure admin access' : 'Sign in to cast your vote'}
          </motion.p>
        </div>

        {/* Role Tabs */}
        {location.pathname !== '/admin-login' && (
          <div className="flex gap-2 mb-6 p-1 glass-card rounded-lg">
            <button
              onClick={() => setRole('voter')}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                role === 'voter'
                  ? 'bg-gradient-to-r from-neonBlue to-neonPurple text-white shadow-neon-blue'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Voter
            </button>
            <button
              onClick={() => setRole('admin')}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                role === 'admin'
                  ? 'bg-gradient-to-r from-neonBlue to-neonPurple text-white shadow-neon-blue'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Admin
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {isAdmin ? 'Username' : 'Voter ID'}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                required
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent transition-all"
                placeholder={isAdmin ? 'Enter username' : 'Enter voter ID'}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent transition-all"
                placeholder="Enter password"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <HolographicButton
              type="submit"
              className="w-full"
              size="lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderOrb size="sm" />
                  <span className="ml-2">Authenticating...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  {isAdmin ? 'Admin Login' : 'Voter Login'}
                </>
              )}
            </HolographicButton>
          </motion.div>
        </form>

        {!isAdmin && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-center text-sm text-gray-400 mt-6"
            >
              <p>Voter accounts are managed by administrators.</p>
              <p className="mt-2">Please contact your administrator to get access.</p>
            </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default LoginPage;
