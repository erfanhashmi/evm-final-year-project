import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

const HolographicButton = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className,
  type = 'button',
  ...props
}) => {
  const baseStyles = 'relative overflow-hidden rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100';
  
  const variants = {
    primary: 'bg-gradient-to-r from-neonBlue to-neonPurple text-white shadow-neon-blue hover:shadow-glow',
    secondary: 'bg-glass border border-neonBlue text-neonBlue hover:bg-neonBlue hover:text-white',
    danger: 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg hover:shadow-red-500/50',
    outline: 'border-2 border-neonBlue text-neonBlue hover:bg-neonBlue hover:text-white',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      {...props}
    >
      {/* Shimmer effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        initial={{ x: '-100%' }}
        animate={{ x: '200%' }}
        transition={{
          repeat: Infinity,
          duration: 3,
          ease: 'linear',
        }}
      />
      
      {/* Content */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
};

export default HolographicButton;

