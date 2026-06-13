import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useLiveAlertSimulator } from '../../hooks/useLiveSimulator';

export default function AppShell() {
  useLiveAlertSimulator();

  return (
    <div className="bg-grid" style={{ height: '100vh', overflow: 'hidden', display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <TopBar />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
