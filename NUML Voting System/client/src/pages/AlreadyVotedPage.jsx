import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Trophy, Home, BarChart3 } from 'lucide-react';
import HolographicButton from '../components/HolographicButton';

const AlreadyVotedPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-darkBg relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-darkBg via-green-900/20 to-darkBg" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="max-w-2xl w-full relative z-10"
      >
        <div className="glass-card p-8 md:p-12">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="mb-6"
            >
              <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-lg">
                <CheckCircle className="h-16 w-16 text-white" />
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl md:text-4xl font-bold text-white mb-4 font-futuristic neon-text"
            >
              You've Already Voted!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-lg text-gray-300 mb-8"
            >
              Thank you, <span className="font-semibold text-neonBlue">{user?.name}</span>, for participating in the election.
              <br />
              Your vote has been recorded and counted.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="glass-card border-l-4 border-neonBlue p-4 rounded mb-8 text-left"
            >
              <div className="flex items-start">
                <Trophy className="h-6 w-6 text-neonBlue mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-white mb-1">Important Notice</p>
                  <p className="text-sm text-gray-300">
                    Each voter can only cast one vote. Your vote has been successfully recorded and cannot be changed.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <HolographicButton
                onClick={() => navigate('/results')}
                size="lg"
                variant="primary"
                className="group"
              >
                <BarChart3 className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                View Results
              </HolographicButton>
              <HolographicButton
                onClick={() => navigate('/')}
                variant="outline"
                size="lg"
                className="group"
              >
                <Home className="h-5 w-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                Go to Home
              </HolographicButton>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AlreadyVotedPage;
