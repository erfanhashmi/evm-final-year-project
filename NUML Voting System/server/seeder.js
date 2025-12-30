const mongoose = require('mongoose');
const { connectDB, MONGODB_URI } = require('./config');
const Admin = require('./models/Admin');
const Voter = require('./models/Voter');
const Candidate = require('./models/Candidate');
const ElectionSettings = require('./models/ElectionSettings');

const runSeeder = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    console.log('\n🌱 Starting Database Seeding...\n');

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🗑️  Clearing existing data...');
    await Admin.deleteMany({});
    await Voter.deleteMany({});
    await Candidate.deleteMany({});
    await ElectionSettings.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Create Admin Account
    console.log('👤 Creating admin account...');
    const admin = await Admin.create({
      username: 'admin',
      password: 'Admin@123',
      role: 'admin'
    });
    console.log('✅ Admin account created:');
    console.log(`   Username: ${admin.username}`);
    console.log(`   Password: Admin@123`);
    console.log(`   Role: ${admin.role}\n`);

    // Create 3 Sample Candidates
    console.log('📋 Creating 3 sample candidates...');
    const candidates = await Candidate.insertMany([
      {
        name: 'Candidate A',
        party: 'Alpha Party',
        symbol: '🅰️', // Using emoji as placeholder - admin can upload images
        votes: 0
      },
      {
        name: 'Candidate B',
        party: 'Beta Party',
        symbol: '🅱️', // Using emoji as placeholder - admin can upload images
        votes: 0
      },
      {
        name: 'Candidate C',
        party: 'Gamma Party',
        symbol: '🆎', // Using emoji as placeholder - admin can upload images
        votes: 0
      }
    ]);
    console.log(`✅ ${candidates.length} candidates created:`);
    candidates.forEach(c => {
      console.log(`   - ${c.name} (${c.party})`);
    });
    console.log('');

    // Create 2 Sample Voters
    // Note: Using create() instead of insertMany() to ensure password hashing works
    console.log('👥 Creating 2 sample voters...');
    const voterData = [
      {
        voterId: 'V001',
        name: 'Ali Raza',
        password: '123456',
        hasVoted: false
      },
      {
        voterId: 'V002',
        name: 'Sara Khan',
        password: '123456',
        hasVoted: false
      }
    ];
    
    // Create voters one by one to ensure password hashing
    const voters = [];
    for (const voterInfo of voterData) {
      const voter = await Voter.create(voterInfo);
      voters.push(voter);
    }
    console.log(`✅ ${voters.length} voters created:`);
    voters.forEach(v => {
      console.log(`   - ${v.voterId}: ${v.name} (Password: 123456)`);
    });
    console.log('');

    // Create Election Settings
    console.log('⚙️  Creating election settings...');
    const settings = await ElectionSettings.create({
      votingEnabled: true,
      electionName: 'NUML Voting System - General Election 2024',
      votingStartTime: new Date(),
      votingEndTime: null,
      electionId: `election_${Date.now()}`
    });
    console.log('✅ Election settings created:');
    console.log(`   Election Name: ${settings.electionName}`);
    console.log(`   Voting Enabled: ${settings.votingEnabled}`);
    console.log('');

    // Summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('📊 SUMMARY:');
    console.log(`   ✅ Admin accounts: 1`);
    console.log(`   ✅ Candidates: ${candidates.length}`);
    console.log(`   ✅ Voters: ${voters.length}`);
    console.log(`   ✅ Election Settings: 1\n`);
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔐 LOGIN CREDENTIALS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('👤 ADMIN:');
    console.log('   Username: admin');
    console.log('   Password: Admin@123\n');
    
    console.log('🗳️  VOTERS (Password for both: 123456):');
    voters.forEach(v => {
      console.log(`   ${v.voterId}: ${v.name}`);
    });
    console.log('');
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👥 CANDIDATES');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    candidates.forEach((c, index) => {
      console.log(`   ${index + 1}. ${c.name} - ${c.party} (${c.symbol})`);
    });
    console.log('');
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚙️  ELECTION SETTINGS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log(`   Election Name: ${settings.electionName}`);
    console.log(`   Voting Status: ${settings.votingEnabled ? '✅ Enabled' : '❌ Disabled'}`);
    console.log(`   Election ID: ${settings.electionId}\n`);
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Database is ready for use!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder Error:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack);
    }
    process.exit(1);
  }
};

// Run seeder
runSeeder();

