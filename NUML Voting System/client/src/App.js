import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ToastProvider from './components/ui/Toast';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
// SignupPage removed - only admins can add voters
import VoterDashboard from './pages/VoterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import VoteSuccess from './pages/VoteSuccess';
import AlreadyVotedPage from './pages/AlreadyVotedPage';
import PublicResultsPage from './pages/PublicResultsPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="App min-h-screen flex flex-col bg-darkBg">
            <ToastProvider />
            <Header />
            <main className="flex-grow pt-16">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/admin-login" element={<LoginPage />} />
                <Route
                  path="/voter-dashboard"
                  element={
                    <ProtectedRoute requiredRole="voter">
                      <VoterDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin-dashboard"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/vote-success"
                  element={
                    <ProtectedRoute requiredRole="voter">
                      <VoteSuccess />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/already-voted"
                  element={
                    <ProtectedRoute requiredRole="voter">
                      <AlreadyVotedPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/results" element={<PublicResultsPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
