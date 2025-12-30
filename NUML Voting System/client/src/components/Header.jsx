import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Vote, LogOut, BarChart3, User } from 'lucide-react';
import HolographicButton from './HolographicButton';
import { motion } from 'framer-motion';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-40 glass-card border-b border-glassBorder"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-10 h-10 rounded-lg bg-gradient-to-br from-neonBlue to-neonPurple flex items-center justify-center shadow-neon-blue"
            >
              <Vote className="w-6 h-6 text-white" />
            </motion.div>
            <span className="text-xl font-bold text-white font-futuristic neon-text group-hover:scale-105 transition-transform">
              NUML Voting System
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <>
                <Link to="/results">
                  <HolographicButton variant="outline" size="sm">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Results
                  </HolographicButton>
                </Link>
                <Link to="/login">
                  <HolographicButton variant="primary" size="sm">
                    Voter Login
                  </HolographicButton>
                </Link>
                <Link to="/admin-login">
                  <HolographicButton variant="secondary" size="sm">
                    Admin
                  </HolographicButton>
                </Link>
              </>
            ) : (
              <>
                {user?.role === 'voter' && (
                  <>
                    <Link to="/results">
                      <HolographicButton variant="outline" size="sm">
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Results
                      </HolographicButton>
                    </Link>
                    {!user?.hasVoted && (
                      <Link to="/voter-dashboard">
                        <HolographicButton variant="primary" size="sm">
                          Dashboard
                        </HolographicButton>
                      </Link>
                    )}
                  </>
                )}
                {user?.role === 'admin' && (
                  <Link to="/admin-dashboard">
                    <HolographicButton variant="primary" size="sm">
                      Admin Dashboard
                    </HolographicButton>
                  </Link>
                )}
                <HolographicButton
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </HolographicButton>
              </>
            )}
          </nav>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
