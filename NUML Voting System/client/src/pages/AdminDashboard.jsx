import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import ResultsPage from './ResultsPage';
import VotersList from '../components/VotersList';
import TurnoutStats from '../components/TurnoutStats';
import VoteHistory from '../components/VoteHistory';
import NewElection from '../components/NewElection';
import GlassModal from '../components/GlassModal';
import HolographicButton from '../components/HolographicButton';
import LoaderOrb from '../components/LoaderOrb';
import { Plus, Edit, Trash2, Building2, User, Users, ToggleLeft, ToggleRight, Save, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('candidates');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [settings, setSettings] = useState({
    votingEnabled: true,
    electionName: 'Election'
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    party: '',
    symbol: ''
  });
  const [symbolFile, setSymbolFile] = useState(null);
  const [symbolPreview, setSymbolPreview] = useState(null);
  const [editingCandidate, setEditingCandidate] = useState(null);

  useEffect(() => {
    if (activeTab === 'candidates') {
      fetchCandidates();
    } else if (activeTab === 'settings') {
      fetchSettings();
    }
  }, [activeTab]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getResults();
      setCandidates(response.data.data.candidates);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.name === 'symbol' && e.target.files && e.target.files[0]) {
      // Handle file upload
      const file = e.target.files[0];
      setSymbolFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setSymbolPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      });
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('party', formData.party);
      
      if (symbolFile) {
        formDataToSend.append('symbol', symbolFile);
      } else if (formData.symbol && !editingCandidate) {
        // Only allow URL for new candidates if no file uploaded
        formDataToSend.append('symbol', formData.symbol);
      }
      
      if (!symbolFile && !formData.symbol && !editingCandidate) {
        toast.error('Please upload an image or provide an image URL');
        setLoading(false);
        return;
      }

      await adminAPI.addCandidate(formDataToSend);
      toast.success('Candidate added successfully!');
      setFormData({ name: '', party: '', symbol: '' });
      setSymbolFile(null);
      setSymbolPreview(null);
      setShowModal(false);
      fetchCandidates();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add candidate');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (candidate) => {
    setEditingCandidate(candidate);
    setFormData({
      name: candidate.name,
      party: candidate.party,
      symbol: candidate.symbol
    });
    setSymbolFile(null);
    // Set preview if symbol is a URL
    if (candidate.symbol && !candidate.symbol.startsWith('/uploads/')) {
      setSymbolPreview(candidate.symbol);
    } else if (candidate.symbol) {
      // It's an uploaded file - show it
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
      setSymbolPreview(`${API_URL.replace('/api', '')}${candidate.symbol}`);
    } else {
      setSymbolPreview(null);
    }
    setShowModal(true);
  };

  const handleUpdateCandidate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('party', formData.party);
      
      if (symbolFile) {
        formDataToSend.append('symbol', symbolFile);
      } else if (formData.symbol) {
        // Keep existing symbol (URL or path)
        formDataToSend.append('symbol', formData.symbol);
      }

      await adminAPI.updateCandidate(editingCandidate._id, formDataToSend);
      toast.success('Candidate updated successfully!');
      setFormData({ name: '', party: '', symbol: '' });
      setSymbolFile(null);
      setSymbolPreview(null);
      setEditingCandidate(null);
      setShowModal(false);
      fetchCandidates();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update candidate');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCandidate = async () => {
    if (!deleteModal) return;
    setLoading(true);

    try {
      await adminAPI.deleteCandidate(deleteModal._id);
      toast.success('Candidate deleted successfully!');
      setDeleteModal(null);
      fetchCandidates();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete candidate');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingCandidate(null);
    setFormData({ name: '', party: '', symbol: '' });
    setSymbolFile(null);
    setSymbolPreview(null);
    setShowModal(false);
  };

  const openAddModal = () => {
    setEditingCandidate(null);
    setFormData({ name: '', party: '', symbol: '' });
    setSymbolFile(null);
    setSymbolPreview(null);
    setShowModal(true);
  };

  const fetchSettings = async () => {
    setSettingsLoading(true);
    try {
      const response = await adminAPI.getSettings();
      setSettings(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleToggleVoting = async () => {
    setSettingsLoading(true);
    try {
      const newVotingEnabled = !settings.votingEnabled;
      const updateData = {
        votingEnabled: newVotingEnabled
      };
      
      // If ending voting, set the end time
      if (!newVotingEnabled) {
        updateData.votingEndTime = new Date();
      }
      
      const response = await adminAPI.updateSettings(updateData);
      setSettings(response.data.data);
      toast.success(
        newVotingEnabled 
          ? '✅ Voting started successfully! Voters can now cast their votes.' 
          : '✅ Voting ended successfully! Results are now visible to everyone.'
      );
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleUpdateElectionName = async (e) => {
    e.preventDefault();
    setSettingsLoading(true);
    try {
      const response = await adminAPI.updateSettings({
        electionName: settings.electionName
      });
      setSettings(response.data.data);
      toast.success('Election name updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleExportCandidates = async () => {
    try {
      const response = await adminAPI.exportCandidates();

      // For CSV, response.data is already a blob
      const blob = response.data instanceof Blob ? response.data : new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `candidates_${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Candidates exported successfully!');
    } catch (error) {
      toast.error('Failed to export candidates');
    }
  };

  return (
    <div className="min-h-screen bg-darkBg flex">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {activeTab === 'candidates' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-7xl mx-auto"
            >
              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-white font-futuristic neon-text mb-2">
                    Manage Candidates
                  </h1>
                  <p className="text-gray-300">Add, edit, or remove candidates from the election</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <HolographicButton onClick={openAddModal} size="md" variant="primary" className="group">
                    <Plus className="h-5 w-5 mr-2 group-hover:rotate-90 transition-transform" />
                    Add Candidate
                  </HolographicButton>
                          <HolographicButton
                            onClick={handleExportCandidates}
                            variant="outline"
                            size="md"
                            className="group"
                          >
                            <Download className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                            Export CSV
                          </HolographicButton>
                </div>
              </div>

              {/* Candidates List */}
              {loading && candidates.length === 0 ? (
                <div className="flex justify-center py-20">
                  <LoaderOrb size="lg" />
                </div>
              ) : candidates.length === 0 ? (
                <div className="glass-card p-12 text-center">
                  <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-300 text-lg">No candidates added yet.</p>
                  <HolographicButton onClick={openAddModal} variant="primary" className="mt-4">
                    Add First Candidate
                  </HolographicButton>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {candidates.map((candidate, index) => (
                    <motion.div
                      key={candidate._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <div className="glass-card hover:shadow-neon-blue transition-all p-6">
                          <div className="flex items-start space-x-4">
                            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0">
                              {candidate.symbol ? (
                                <img
                                  src={candidate.symbol.startsWith('/uploads/') 
                                    ? `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5001'}${candidate.symbol}`
                                    : candidate.symbol}
                                  alt={candidate.name}
                                  className="w-full h-full object-cover rounded-lg"
                                  onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/64?text=Symbol';
                                  }}
                                />
                              ) : (
                                <Building2 className="h-8 w-8 text-blue-600" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-lg font-semibold text-white truncate font-futuristic">
                                {candidate.name}
                              </h3>
                              <p className="text-sm text-gray-300 flex items-center mt-1">
                                <User className="h-4 w-4 mr-1 text-neonCyan" />
                                {candidate.party}
                              </p>
                              <p className="text-xs text-gray-400 mt-2">
                                Votes: <span className="font-semibold text-neonBlue">{candidate.votes}</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex space-x-2 mt-4 pt-4 border-t border-glassBorder">
                            <HolographicButton
                              onClick={() => handleEditClick(candidate)}
                              variant="outline"
                              size="sm"
                              className="flex-1"
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </HolographicButton>
                            <HolographicButton
                              onClick={() => setDeleteModal(candidate)}
                              variant="danger"
                              size="sm"
                              className="flex-1"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </HolographicButton>
                          </div>
                        </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'voters' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-7xl mx-auto space-y-8"
            >
              <div>
                <h1 className="text-3xl font-bold text-white font-futuristic neon-text mb-2">
                  Voter Management & Analytics
                </h1>
                <p className="text-gray-300">View and manage all registered voters</p>
              </div>

              {/* Turnout Stats */}
              <TurnoutStats />

              {/* Voters List */}
              <VotersList />
            </motion.div>
          )}

              {activeTab === 'results' && <ResultsPage />}

              {activeTab === 'vote-history' && <VoteHistory />}

              {activeTab === 'new-election' && <NewElection />}

              {activeTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto"
            >
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white font-futuristic neon-text mb-2">
                  Election Settings
                </h1>
                <p className="text-gray-300">Control voting status and election configuration</p>
              </div>

              {settingsLoading ? (
                <div className="flex justify-center py-20">
                  <LoaderOrb size="lg" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Voting Control */}
                  <div className="glass-card">
                    <div className="p-6 border-b border-glassBorder">
                      <h3 className="text-xl font-bold text-white font-futuristic">Voting Control</h3>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-white mb-1 font-futuristic">
                            Enable/Disable Voting
                          </h3>
                          <p className="text-sm text-gray-300">
                            {settings.votingEnabled
                              ? 'Voting is currently active. Voters can cast their votes. Results are hidden from public view.'
                              : 'Voting has ended. Results are now visible to everyone.'}
                          </p>
                        </div>
                        <HolographicButton
                          onClick={handleToggleVoting}
                          disabled={settingsLoading}
                          variant={settings.votingEnabled ? 'danger' : 'primary'}
                          size="lg"
                          className="group"
                        >
                          {settings.votingEnabled ? (
                            <>
                              <ToggleRight className="h-5 w-5 mr-2" />
                              End Voting
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="h-5 w-5 mr-2" />
                              Start Voting
                            </>
                          )}
                        </HolographicButton>
                      </div>
                    </div>
                  </div>

                  {/* Election Name */}
                  <div className="glass-card">
                    <div className="p-6 border-b border-glassBorder">
                      <h3 className="text-xl font-bold text-white font-futuristic">Election Information</h3>
                    </div>
                    <div className="p-6">
                      <form onSubmit={handleUpdateElectionName} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Election Name
                          </label>
                          <input
                            type="text"
                            value={settings.electionName}
                            onChange={(e) => setSettings({ ...settings, electionName: e.target.value })}
                            className="w-full px-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                            placeholder="Enter election name"
                          />
                        </div>
                        <HolographicButton type="submit" variant="primary" disabled={settingsLoading}>
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
                        </HolographicButton>
                      </form>
                    </div>
                  </div>

                  {/* Status Info */}
                  <div className="glass-card bg-neonBlue/10 border-neonBlue/30">
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-white mb-2 font-futuristic">Current Status</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center">
                          <span className="font-medium text-gray-300 w-32">Voting Status:</span>
                          <span className={`font-semibold ${settings.votingEnabled ? 'text-green-400' : 'text-red-400'}`}>
                            {settings.votingEnabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium text-gray-300 w-32">Election Name:</span>
                          <span className="text-white">{settings.electionName}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      <GlassModal
        isOpen={showModal}
        onClose={handleCancelEdit}
        title={editingCandidate ? 'Edit Candidate' : 'Add New Candidate'}
      >
        <form onSubmit={editingCandidate ? handleUpdateCandidate : handleAddCandidate}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Candidate Name
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Enter candidate name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Party Name
              </label>
              <input
                type="text"
                name="party"
                required
                value={formData.party}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Enter party name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Candidate Symbol/Image
              </label>
              
              {/* Image Preview */}
              {symbolPreview && (
                <div className="mb-3">
                  <img
                    src={symbolPreview}
                    alt="Symbol preview"
                    className="w-32 h-32 object-contain rounded-lg border border-glassBorder bg-darkCard/50 p-2"
                  />
                </div>
              )}
              
              {/* File Upload Input */}
              <input
                type="file"
                name="symbol"
                accept="image/*"
                required={!editingCandidate && !formData.symbol}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-neonBlue file:text-white hover:file:bg-neonPurple file:cursor-pointer focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
              />
              
              <p className="text-xs text-gray-400 mt-2">
                Upload an image file (JPG, PNG, GIF, WebP, SVG). Max size: 5MB
                {editingCandidate && ' (Leave empty to keep current image)'}
              </p>
            </div>
            <div className="flex space-x-4 pt-4">
              <HolographicButton
                type="button"
                onClick={handleCancelEdit}
                variant="outline"
                className="flex-1"
                disabled={loading}
              >
                Cancel
              </HolographicButton>
              <HolographicButton
                type="submit"
                variant="primary"
                className="flex-1"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderOrb size="sm" />
                    <span className="ml-2">Processing...</span>
                  </>
                ) : editingCandidate ? (
                  'Update Candidate'
                ) : (
                  'Add Candidate'
                )}
              </HolographicButton>
            </div>
          </div>
        </form>
      </GlassModal>

      {/* Delete Confirmation Modal */}
      <GlassModal
        isOpen={!!deleteModal}
        onClose={() => !loading && setDeleteModal(null)}
        title="Delete Candidate"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to delete <strong className="text-white">{deleteModal?.name}</strong>? This action cannot be undone.
          </p>
          <div className="flex space-x-4">
            <HolographicButton
              onClick={() => setDeleteModal(null)}
              variant="outline"
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </HolographicButton>
            <HolographicButton
              onClick={handleDeleteCandidate}
              variant="danger"
              className="flex-1"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderOrb size="sm" />
                  <span className="ml-2">Deleting...</span>
                </>
              ) : (
                'Delete'
              )}
            </HolographicButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
};

export default AdminDashboard;
