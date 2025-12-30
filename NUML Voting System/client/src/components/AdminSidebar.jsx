import React from 'react';
import { Users, BarChart3, Settings, LogOut, UserCheck, History, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import HolographicButton from './HolographicButton';
import { motion } from 'framer-motion';

const AdminSidebar = ({ activeTab, setActiveTab }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { id: 'candidates', label: 'Manage Candidates', icon: Users },
    { id: 'voters', label: 'Voter Management', icon: UserCheck },
    { id: 'results', label: 'View Results', icon: BarChart3 },
    { id: 'vote-history', label: 'Vote History', icon: History },
    { id: 'new-election', label: 'New Election', icon: RotateCcw },
    { id: 'settings', label: 'Election Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 glass-card border-r border-glassBorder min-h-screen flex flex-col">
      <div className="p-6 border-b border-glassBorder">
        <h2 className="text-xl font-bold text-white font-futuristic neon-text">Admin Panel</h2>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ x: 5 }}
              className={cn(
                'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all',
                isActive
                  ? 'bg-gradient-to-r from-neonBlue to-neonPurple text-white shadow-neon-blue'
                  : 'text-gray-300 hover:bg-glass hover:text-white'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-glassBorder">
        <HolographicButton
          onClick={handleLogout}
          variant="outline"
          className="w-full justify-start"
          size="sm"
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </HolographicButton>
      </div>
    </aside>
  );
};

export default AdminSidebar;
