import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Home, BarChart3 } from 'lucide-react';
import HolographicButton from '../components/HolographicButton';
import VoiceNarrator from '../components/VoiceNarrator';

const VoteSuccess = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/');
    }, 10000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-darkBg relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-darkBg via-purple-900/20 to-darkBg" />
      
      <VoiceNarrator text="Your vote has been successfully recorded. Thank you for participating in the election." />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="glass-card p-12 max-w-2xl w-full text-center relative z-10"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="mb-6"
        >
          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-lg">
            <CheckCircle className="h-16 w-16 text-white" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-4xl md:text-5xl font-bold text-white mb-4 font-futuristic neon-text"
        >
          Vote Recorded!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-xl text-gray-300 mb-8"
        >
          Thank you, <span className="font-semibold text-neonBlue">{user?.name}</span>!
          <br />
          Your vote has been successfully recorded and counted.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-gray-500 mb-8"
        >
          Redirecting to home page in 10 seconds...
        </motion.p>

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
      </motion.div>
    </div>
  );
};

export default VoteSuccess;
