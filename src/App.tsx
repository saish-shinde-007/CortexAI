import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AgentProvider } from './contexts/AgentContext';
import { AgentProvider as EnhancedAgentProvider } from './contexts/EnhancedAgentContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import WorkflowBuilder from './pages/WorkflowBuilder';
import AgentStudio from './pages/AgentStudio';
import EnhancedAgentStudio from './pages/EnhancedAgentStudio';
import DataExtraction from './pages/DataExtraction';
import Monitoring from './pages/Monitoring';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import DemoScraper from './components/DemoScraper';
import HumanLikeAgentDemo from './components/HumanLikeAgentDemo';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AgentProvider>
          <EnhancedAgentProvider>
            <Router>
              <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/" element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  <Route path="/workflow" element={
                    <ProtectedRoute>
                      <Layout>
                        <WorkflowBuilder />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  <Route path="/agents" element={
                    <ProtectedRoute>
                      <Layout>
                        <AgentStudio />
                      </Layout>
                    </ProtectedRoute>
                  } />
                <Route path="/data" element={
                  <ProtectedRoute>
                    <Layout>
                      <DataExtraction />
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/monitoring" element={
                  <ProtectedRoute>
                    <Layout>
                      <Monitoring />
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/settings" element={
                  <ProtectedRoute>
                    <Layout>
                      <Settings />
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/demo" element={
                  <ProtectedRoute>
                    <Layout>
                      <DemoScraper />
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/human-demo" element={
                  <ProtectedRoute>
                    <Layout>
                      <HumanLikeAgentDemo />
                    </Layout>
                  </ProtectedRoute>
                } />
                </Routes>
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: '#363636',
                      color: '#fff',
                    },
                    success: {
                      duration: 3000,
                      iconTheme: {
                        primary: '#22c55e',
                        secondary: '#fff',
                      },
                    },
                    error: {
                      duration: 5000,
                      iconTheme: {
                        primary: '#ef4444',
                        secondary: '#fff',
                      },
                    },
                  }}
                />
              </div>
            </Router>
          </EnhancedAgentProvider>
        </AgentProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
