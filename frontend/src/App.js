import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UploaderDashboard from './pages/UploaderDashboard';
import DownloaderDashboard from './pages/DownloaderDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Protected routes */}
            <Route 
              path="/uploader-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['uploader']}>
                  <UploaderDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/downloader-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['downloader']}>
                  <DownloaderDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
