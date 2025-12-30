import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../services/api';
import LoaderOrb from './LoaderOrb';
import HolographicButton from './HolographicButton';
import GlassModal from './GlassModal';
import { User, CheckCircle, XCircle, Search, Filter, UserPlus, Lock, Mail, Upload, Download, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const VotersList = () => {
  const [voters, setVoters] = useState([]);
  const [filteredVoters, setFilteredVoters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'voted', 'notVoted'
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [addingVoter, setAddingVoter] = useState(false);
  const [updatingVoter, setUpdatingVoter] = useState(false);
  const [deletingVoter, setDeletingVoter] = useState(false);
  const [importingVoters, setImportingVoters] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [importResults, setImportResults] = useState(null);
  const [editingVoter, setEditingVoter] = useState(null);
  const [voterForm, setVoterForm] = useState({
    voterId: '',
    name: '',
    password: ''
  });

  useEffect(() => {
    fetchVoters();
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchVoters, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [voters, filter, searchTerm]);

  const fetchVoters = async () => {
    try {
      const response = await adminAPI.getVoters();
      setVoters(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch voters');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...voters];

    // Apply status filter
    if (filter === 'voted') {
      filtered = filtered.filter(voter => voter.hasVoted);
    } else if (filter === 'notVoted') {
      filtered = filtered.filter(voter => !voter.hasVoted);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        voter =>
          voter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          voter.voterId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredVoters(filtered);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleAddVoter = async (e) => {
    e.preventDefault();
    
    if (!voterForm.voterId || !voterForm.name || !voterForm.password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (voterForm.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setAddingVoter(true);
    try {
      await adminAPI.addVoter(voterForm.voterId, voterForm.name, voterForm.password);
      toast.success('Voter added successfully!');
      setVoterForm({ voterId: '', name: '', password: '' });
      setShowAddModal(false);
      fetchVoters();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add voter');
    } finally {
      setAddingVoter(false);
    }
  };

  const handleInputChange = (e) => {
    setVoterForm({
      ...voterForm,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const fileName = file.name.toLowerCase();
      const isValidCSV = fileName.endsWith('.csv') || 
                        file.type === 'text/csv' || 
                        file.type === 'application/vnd.ms-excel' ||
                        file.type === 'application/csv';
      if (isValidCSV) {
        setCsvFile(file);
      } else {
        toast.error('Please select a valid CSV file (.csv extension)');
        e.target.value = ''; // Reset file input
      }
    }
  };

  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('CSV file must have at least a header and one data row');
    }

    // Parse CSV with proper handling of quoted values
    const parseCSVLine = (line) => {
      const result = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headers = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase().replace(/^"|"$/g, ''));
    const requiredHeaders = ['voterid', 'name', 'password'];
    
    // Check if all required headers are present
    const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
    if (missingHeaders.length > 0) {
      throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
    }

    const voters = [];
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]).map(v => v.trim().replace(/^"|"$/g, ''));
      if (values.length >= 3) {
        const voterIdIndex = headers.indexOf('voterid');
        const nameIndex = headers.indexOf('name');
        const passwordIndex = headers.indexOf('password');
        
        if (voterIdIndex !== -1 && nameIndex !== -1 && passwordIndex !== -1) {
          const voterId = values[voterIdIndex];
          const name = values[nameIndex];
          const password = values[passwordIndex];
          
          if (voterId && name && password) {
            voters.push({
              voterId,
              name,
              password
            });
          }
        }
      }
    }

    return voters;
  };

  const handleImportCSV = async () => {
    if (!csvFile) {
      toast.error('Please select a CSV file');
      return;
    }

    setImportingVoters(true);
    setImportResults(null);

    try {
      const text = await csvFile.text();
      const voters = parseCSV(text);

      if (voters.length === 0) {
        toast.error('No valid voters found in CSV file');
        setImportingVoters(false);
        return;
      }

      const response = await adminAPI.importVoters(voters);
      setImportResults(response.data.data);
      toast.success(response.data.message);
      setCsvFile(null);
      fetchVoters();
      
      // Auto-close modal after 3 seconds if successful
      if (response.data.data.success.length > 0) {
        setTimeout(() => {
          setShowImportModal(false);
          setImportResults(null);
        }, 3000);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to import CSV file');
    } finally {
      setImportingVoters(false);
    }
  };

  const handleEditClick = (voter) => {
    setEditingVoter(voter);
    setVoterForm({
      voterId: voter.voterId,
      name: voter.name,
      password: '' // Don't pre-fill password
    });
    setShowEditModal(true);
  };

  const handleUpdateVoter = async (e) => {
    e.preventDefault();
    
    if (!voterForm.voterId || !voterForm.name) {
      toast.error('Please fill in voter ID and name');
      return;
    }

    if (voterForm.password && voterForm.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setUpdatingVoter(true);
    try {
      await adminAPI.updateVoter(
        editingVoter._id,
        voterForm.voterId,
        voterForm.name,
        voterForm.password || undefined
      );
      toast.success('Voter updated successfully!');
      setVoterForm({ voterId: '', name: '', password: '' });
      setEditingVoter(null);
      setShowEditModal(false);
      fetchVoters();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update voter');
    } finally {
      setUpdatingVoter(false);
    }
  };

  const handleDeleteClick = (voter) => {
    setEditingVoter(voter);
    setShowDeleteModal(true);
  };

  const handleDeleteVoter = async () => {
    if (!editingVoter) return;
    
    setDeletingVoter(true);
    try {
      await adminAPI.deleteVoter(editingVoter._id);
      toast.success('Voter deleted successfully!');
      setEditingVoter(null);
      setShowDeleteModal(false);
      fetchVoters();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete voter');
    } finally {
      setDeletingVoter(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await adminAPI.exportVoters();
      
      // For CSV, response.data is already a blob
      const blob = response.data instanceof Blob ? response.data : new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `voters_${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Voters exported successfully!');
    } catch (error) {
      toast.error('Failed to export voters');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoaderOrb size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white font-futuristic mb-1">
              Voter Management
            </h2>
            <p className="text-gray-400 text-sm">
              Total: {voters.length} | Voted: {voters.filter(v => v.hasVoted).length} | Not Voted: {voters.filter(v => !v.hasVoted).length}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <HolographicButton
              onClick={() => setShowAddModal(true)}
              variant="primary"
              size="md"
              className="group"
            >
              <UserPlus className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
              Add Voter
            </HolographicButton>
            <HolographicButton
              onClick={() => setShowImportModal(true)}
              variant="outline"
              size="md"
              className="group"
            >
              <Upload className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
              Import CSV
            </HolographicButton>
            <HolographicButton
              onClick={handleExport}
              variant="outline"
              size="md"
              className="group"
            >
              <Download className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
              Export CSV
            </HolographicButton>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
            />
          </div>

          <div className="flex gap-2">
            <HolographicButton
              onClick={() => setFilter('all')}
              variant={filter === 'all' ? 'primary' : 'outline'}
              size="sm"
            >
              <Filter className="h-4 w-4 mr-1" />
              All
            </HolographicButton>
            <HolographicButton
              onClick={() => setFilter('voted')}
              variant={filter === 'voted' ? 'primary' : 'outline'}
              size="sm"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Voted
            </HolographicButton>
            <HolographicButton
              onClick={() => setFilter('notVoted')}
              variant={filter === 'notVoted' ? 'primary' : 'outline'}
              size="sm"
            >
              <XCircle className="h-4 w-4 mr-1" />
              Not Voted
            </HolographicButton>
          </div>
        </div>
      </div>

      {/* Voters Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-glass/50 border-b border-glassBorder">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Voter ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Voted For
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Registered
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider font-futuristic">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glassBorder">
              {filteredVoters.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                    {searchTerm ? 'No voters found matching your search' : 'No voters found'}
                  </td>
                </tr>
              ) : (
                filteredVoters.map((voter, index) => (
                  <motion.tr
                    key={voter._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-glass/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="h-4 w-4 text-neonCyan mr-2" />
                        <span className="text-sm font-medium text-white">{voter.voterId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-300">{voter.name}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {voter.hasVoted ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-400/20 text-green-400 border border-green-400/30">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Voted
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-400/20 text-red-400 border border-red-400/30">
                          <XCircle className="h-3 w-3 mr-1" />
                          Not Voted
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {voter.votedFor ? (
                        <div>
                          <span className="text-sm text-white font-medium">
                            {voter.votedFor.name}
                          </span>
                          <span className="text-xs text-gray-400 ml-2">
                            ({voter.votedFor.party})
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {formatDate(voter.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <HolographicButton
                          onClick={() => handleEditClick(voter)}
                          variant="outline"
                          size="sm"
                          className="group"
                        >
                          <Edit className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        </HolographicButton>
                        <HolographicButton
                          onClick={() => handleDeleteClick(voter)}
                          variant="danger"
                          size="sm"
                          className="group"
                        >
                          <Trash2 className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        </HolographicButton>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Voter Modal */}
      <GlassModal
        isOpen={showAddModal}
        onClose={() => !addingVoter && setShowAddModal(false)}
        title="Add New Voter"
      >
        <form onSubmit={handleAddVoter} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Voter ID
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="voterId"
                required
                value={voterForm.voterId}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Enter voter ID"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Full Name
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="name"
                required
                value={voterForm.name}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Enter full name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="password"
                name="password"
                required
                value={voterForm.password}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Enter password (min 6 characters)"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">Minimum 6 characters required</p>
          </div>

          <div className="flex space-x-4 pt-4">
            <HolographicButton
              type="button"
              onClick={() => setShowAddModal(false)}
              variant="outline"
              className="flex-1"
              disabled={addingVoter}
            >
              Cancel
            </HolographicButton>
            <HolographicButton
              type="submit"
              variant="primary"
              className="flex-1"
              disabled={addingVoter}
            >
              {addingVoter ? (
                <>
                  <LoaderOrb size="sm" />
                  <span className="ml-2">Adding...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Voter
                </>
              )}
            </HolographicButton>
          </div>
        </form>
      </GlassModal>

      {/* Import CSV Modal */}
      <GlassModal
        isOpen={showImportModal}
        onClose={() => !importingVoters && (setShowImportModal(false), setCsvFile(null), setImportResults(null))}
        title="Import Voters from CSV"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              CSV File Format
            </label>
            <div className="glass-card bg-neonBlue/10 border-neonBlue/30 p-4 rounded-lg mb-4">
              <p className="text-xs text-gray-300 mb-2">Required columns: <code className="text-neonBlue">voterId, name, password</code></p>
              <p className="text-xs text-gray-400">Example:</p>
              <pre className="text-xs text-gray-400 mt-1 bg-darkCard/50 p-2 rounded overflow-x-auto">
{`voterId,name,password
V001,John Doe,password123
V002,Jane Smith,password456`}
              </pre>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Select CSV File
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="w-full px-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-neonBlue file:text-white hover:file:bg-neonPurple file:cursor-pointer"
              disabled={importingVoters}
            />
            {csvFile && (
              <p className="text-sm text-green-400 mt-2">
                Selected: {csvFile.name}
              </p>
            )}
          </div>

          {importResults && (
            <div className="glass-card p-4 rounded-lg space-y-2">
              <p className="text-sm font-semibold text-white mb-2">Import Results:</p>
              {importResults.success.length > 0 && (
                <p className="text-sm text-green-400">
                  ✓ {importResults.success.length} voters added successfully
                </p>
              )}
              {importResults.skipped.length > 0 && (
                <p className="text-sm text-yellow-400">
                  ⚠ {importResults.skipped.length} voters skipped (already exist)
                </p>
              )}
              {importResults.failed.length > 0 && (
                <div>
                  <p className="text-sm text-red-400 mb-1">
                    ✗ {importResults.failed.length} voters failed
                  </p>
                  <details className="text-xs text-gray-400">
                    <summary className="cursor-pointer text-red-400">View errors</summary>
                    <ul className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                      {importResults.failed.map((fail, idx) => (
                        <li key={idx}>• {fail.voterId}: {fail.reason}</li>
                      ))}
                    </ul>
                  </details>
                </div>
              )}
            </div>
          )}

          <div className="flex space-x-4 pt-4">
            <HolographicButton
              type="button"
              onClick={() => {
                setShowImportModal(false);
                setCsvFile(null);
                setImportResults(null);
              }}
              variant="outline"
              className="flex-1"
              disabled={importingVoters}
            >
              Cancel
            </HolographicButton>
            <HolographicButton
              onClick={handleImportCSV}
              variant="primary"
              className="flex-1"
              disabled={importingVoters || !csvFile}
            >
              {importingVoters ? (
                <>
                  <LoaderOrb size="sm" />
                  <span className="ml-2">Importing...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Import Voters
                </>
              )}
            </HolographicButton>
          </div>
        </div>
      </GlassModal>

      {/* Edit Voter Modal */}
      <GlassModal
        isOpen={showEditModal}
        onClose={() => !updatingVoter && (setShowEditModal(false), setEditingVoter(null), setVoterForm({ voterId: '', name: '', password: '' }))}
        title="Edit Voter"
      >
        <form onSubmit={handleUpdateVoter} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Voter ID
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="voterId"
                required
                value={voterForm.voterId}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Enter voter ID"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Full Name
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="name"
                required
                value={voterForm.name}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Enter full name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              New Password (Optional)
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="password"
                name="password"
                value={voterForm.password}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2 bg-darkCard/50 border border-glassBorder rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-neonBlue focus:border-transparent"
                placeholder="Leave empty to keep current password"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">Leave empty to keep current password. Minimum 6 characters if changing.</p>
          </div>

          <div className="flex space-x-4 pt-4">
            <HolographicButton
              type="button"
              onClick={() => {
                setShowEditModal(false);
                setEditingVoter(null);
                setVoterForm({ voterId: '', name: '', password: '' });
              }}
              variant="outline"
              className="flex-1"
              disabled={updatingVoter}
            >
              Cancel
            </HolographicButton>
            <HolographicButton
              type="submit"
              variant="primary"
              className="flex-1"
              disabled={updatingVoter}
            >
              {updatingVoter ? (
                <>
                  <LoaderOrb size="sm" />
                  <span className="ml-2">Updating...</span>
                </>
              ) : (
                <>
                  <Edit className="h-4 w-4 mr-2" />
                  Update Voter
                </>
              )}
            </HolographicButton>
          </div>
        </form>
      </GlassModal>

      {/* Delete Voter Confirmation Modal */}
      <GlassModal
        isOpen={showDeleteModal}
        onClose={() => !deletingVoter && (setShowDeleteModal(false), setEditingVoter(null))}
        title="Delete Voter"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to delete voter <strong className="text-white">{editingVoter?.voterId}</strong> ({editingVoter?.name})?
          </p>
          <p className="text-sm text-red-400">
            ⚠️ This action cannot be undone. All voter data will be permanently deleted.
          </p>
          <div className="flex space-x-4 pt-4">
            <HolographicButton
              onClick={() => {
                setShowDeleteModal(false);
                setEditingVoter(null);
              }}
              variant="outline"
              className="flex-1"
              disabled={deletingVoter}
            >
              Cancel
            </HolographicButton>
            <HolographicButton
              onClick={handleDeleteVoter}
              variant="danger"
              className="flex-1"
              disabled={deletingVoter}
            >
              {deletingVoter ? (
                <>
                  <LoaderOrb size="sm" />
                  <span className="ml-2">Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Voter
                </>
              )}
            </HolographicButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
};

export default VotersList;

