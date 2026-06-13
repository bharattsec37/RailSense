import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import AppShell from './components/layout/AppShell';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LiveMap from './pages/LiveMap';
import AlertCenter from './pages/AlertCenter';
import IncidentManagement from './pages/IncidentManagement';
import NodeManagement from './pages/NodeManagement';
import AIExplainability from './pages/AIExplainability';
import Analytics from './pages/Analytics';
import EmergencyOps from './pages/EmergencyOps';
import DemoMode from './pages/DemoMode';
import Settings from './pages/Settings';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"  element={<Dashboard />} />
          <Route path="map"        element={<LiveMap />} />
          <Route path="alerts"     element={<AlertCenter />} />
          <Route path="incidents"  element={<IncidentManagement />} />
          <Route path="nodes"      element={<NodeManagement />} />
          <Route path="ai"         element={<AIExplainability />} />
          <Route path="analytics"  element={<Analytics />} />
          <Route path="emergency"  element={<EmergencyOps />} />
          <Route path="demo"       element={<DemoMode />} />
          <Route path="settings"   element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
