import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="relative mt-auto border-t border-glassBorder bg-darkCard/50 backdrop-blur-xl">
      {/* Animated ticker */}
      <div className="overflow-hidden border-b border-glassBorder">
        <motion.div
          className="flex whitespace-nowrap py-2"
          animate={{
            x: [0, -1000],
          }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: 'loop',
              duration: 20,
              ease: 'linear',
            },
          }}
        >
          <span className="text-sm text-gray-400 font-futuristic mr-8">
            ⚡ FUTURE OF DEMOCRACY ⚡ SECURE ⚡ TRANSPARENT ⚡ DIGITAL ⚡
          </span>
          <span className="text-sm text-gray-400 font-futuristic mr-8">
            ⚡ FUTURE OF DEMOCRACY ⚡ SECURE ⚡ TRANSPARENT ⚡ DIGITAL ⚡
          </span>
        </motion.div>
      </div>

      {/* Footer content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0">
            <p className="text-sm text-gray-400 flex items-center">
              © NUML Voting System. Made with{' '}
              <Heart className="w-4 h-4 mx-1 text-neonPink animate-pulse" />{' '}
              for transparent democracy.
            </p>
          </div>
          <div className="flex items-center space-x-6">
            <span className="text-xs text-gray-500 font-futuristic">
              Powered by React • Node.js • MongoDB
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

