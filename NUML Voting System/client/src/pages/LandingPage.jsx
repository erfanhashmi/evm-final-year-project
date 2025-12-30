import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Zap, Lock, Users, BarChart3, CheckCircle } from 'lucide-react';
import ParticleBackground from '../components/ParticleBackground';
import VoiceNarrator from '../components/VoiceNarrator';
import HolographicButton from '../components/HolographicButton';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();
  const [voicePlayed, setVoicePlayed] = useState(false);

  useEffect(() => {
    if (!voicePlayed) {
      setVoicePlayed(true);
    }
  }, [voicePlayed]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <ParticleBackground />
      <VoiceNarrator 
        text="Welcome to the future of democracy. NUML Voting System." 
        enabled={!voicePlayed}
      />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
        <div className="container mx-auto text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mb-8"
          >
            <motion.h1
              className="text-6xl md:text-8xl font-bold mb-6 font-futuristic neon-text"
              animate={{
                textShadow: [
                  '0 0 20px rgba(0, 183, 255, 0.8)',
                  '0 0 40px rgba(124, 58, 237, 0.8)',
                  '0 0 20px rgba(0, 183, 255, 0.8)',
                ],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              NUML VOTING
            </motion.h1>
            <motion.h2
              className="text-4xl md:text-6xl font-bold mb-4 font-futuristic text-neonPurple"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              SYSTEM
            </motion.h2>
            <motion.p
              className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.8 }}
            >
              A secure, transparent, and digital way to conduct elections.
              <br />
              <span className="text-neonCyan">Experience the future of democracy.</span>
            </motion.p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-6 justify-center mb-20"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
          >
            {!isAuthenticated ? (
              <>
                <Link to="/login">
                  <HolographicButton size="lg" variant="primary" className="group">
                    Vote Now
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </HolographicButton>
                </Link>
                <Link to="/results">
                  <HolographicButton size="lg" variant="outline">
                    <BarChart3 className="mr-2 w-5 h-5" />
                    View Results
                  </HolographicButton>
                </Link>
                <Link to="/admin-login">
                  <HolographicButton size="lg" variant="secondary">
                    Admin Console
                  </HolographicButton>
                </Link>
              </>
            ) : (
              <>
                {user?.role === 'voter' && !user?.hasVoted && (
                  <Link to="/voter-dashboard">
                    <HolographicButton size="lg" variant="primary">
                      Go to Dashboard
                    </HolographicButton>
                  </Link>
                )}
                <Link to="/results">
                  <HolographicButton size="lg" variant="outline">
                    <BarChart3 className="mr-2 w-5 h-5" />
                    View Results
                  </HolographicButton>
                </Link>
              </>
            )}
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto">
          <motion.h2
            className="text-4xl md:text-5xl font-bold text-center mb-16 font-futuristic neon-text"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            How It Works
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Users, title: 'Get Access', desc: 'Contact administrator to get your voter account' },
              { icon: Zap, title: 'Vote', desc: 'Cast your vote for your preferred candidate' },
              { icon: BarChart3, title: 'Results', desc: 'View real-time election results' },
            ].map((step, index) => (
              <motion.div
                key={step.title}
                className="glass-card p-8 text-center"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ y: -10, scale: 1.05 }}
              >
                <motion.div
                  className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-neonBlue to-neonPurple flex items-center justify-center"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <step.icon className="w-8 h-8 text-white" />
                </motion.div>
                <h3 className="text-2xl font-bold mb-2 font-futuristic text-white">{step.title}</h3>
                <p className="text-gray-300">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto">
          <motion.h2
            className="text-4xl md:text-5xl font-bold text-center mb-16 font-futuristic neon-text"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            Key Features
          </motion.h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: 'Secure', desc: 'End-to-end encryption and JWT authentication' },
              { icon: Lock, title: 'Transparent', desc: 'Blockchain-inspired vote verification' },
              { icon: Zap, title: 'Fast', desc: 'Real-time results and instant vote processing' },
              { icon: Users, title: 'Accessible', desc: 'Easy-to-use interface for all voters' },
              { icon: CheckCircle, title: 'Reliable', desc: 'One vote per person guarantee' },
              { icon: BarChart3, title: 'Analytics', desc: 'Live statistics and result visualization' },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                className="glass-card p-6 hover:shadow-neon-blue transition-all"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <feature.icon className="w-10 h-10 text-neonBlue mb-4" />
                <h3 className="text-xl font-bold mb-2 font-futuristic text-white">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto text-center">
          <motion.div
            className="glass-card p-12 max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6 font-futuristic neon-text">
              About the Project
            </h2>
            <p className="text-gray-300 text-lg leading-relaxed">
              Built with cutting-edge technology to revolutionize the voting process.
              This system ensures security, transparency, and accessibility for all participants.
              Experience the future of democratic participation.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

