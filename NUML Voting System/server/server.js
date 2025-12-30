const express = require('express');
const cors = require('cors');
const { connectDB, PORT } = require('./config');

// Import routes
const authRoutes = require('./routes/authRoutes');
const voterRoutes = require('./routes/voterRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.CLIENT_URL
  ].filter(Boolean), // Remove undefined values
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  preflightContinue: false,
  optionsSuccessStatus: 204
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/voters', voterRoutes);
app.use('/api/admin', adminRoutes);

// Public results endpoint (no auth required)
// Results are only shown when voting has ended
app.get('/api/results', async (req, res) => {
  try {
    const ElectionSettings = require('./models/ElectionSettings');
    const Candidate = require('./models/Candidate');
    
    // Check if voting has ended
    const settings = await ElectionSettings.getSettings();
    
    if (settings.votingEnabled) {
      // Voting is still active - don't show results
      return res.status(200).json({
        success: true,
        votingActive: true,
        message: 'Voting is still in progress. Results will be available after voting ends.',
        data: null
      });
    }
    
    // Voting has ended - show results
    const candidates = await Candidate.find().sort({ votes: -1 });
    const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
    const maxVotes = candidates.length > 0 ? candidates[0].votes : 0;
    const winners = candidates.filter(c => c.votes === maxVotes && maxVotes > 0);

    res.status(200).json({
      success: true,
      votingActive: false,
      data: {
        candidates,
        totalVotes,
        winners: winners.map(w => ({
          id: w._id,
          name: w.name,
          party: w.party,
          votes: w.votes
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Connect to MongoDB and Start Server
const startServer = async () => {
  try {
    await connectDB();
    
    // Start server with error handling for port conflicts
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 API available at: http://localhost:${PORT}/api`);
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Please kill the process using this port.`);
        console.error(`   Run: lsof -ti:${PORT} | xargs kill -9`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
        process.exit(1);
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;

