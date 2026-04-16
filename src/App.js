import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import CreateParcel from './pages/CreateParcel';
import StatusUpdatePage from './pages/StatusUpdate';
import Pickup from './pages/Pickup';
import AssignAgent from './pages/AssignAgent';
import AgentManagement from './pages/AgentManagement';
import TrackingPage from './pages/TrackingPage';
import './index.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Protected routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <Dashboard />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <Dashboard />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/create-parcel" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <CreateParcel />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/status-update" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <StatusUpdatePage />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/pickup" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <Pickup />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/assign-agent" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <AssignAgent />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/agent-management" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <AgentManagement />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/tracking" element={
            <ProtectedRoute>
              <div>
                <Navbar />
                <main>
                  <TrackingPage />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Redirect any unknown routes to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
