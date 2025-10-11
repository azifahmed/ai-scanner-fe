import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Dashboard from './components/Dashboard';
import Models from './components/Models';
import Scanning from './components/Scanning';
import SystemHealth from './components/SystemHealth';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-brand">
            <h1>AI Model Scanner</h1>
          </div>
          <div className="nav-links">
            <Link to="/" className="nav-link">Dashboard</Link>
            <Link to="/models" className="nav-link">Models</Link>
            <Link to="/scanning" className="nav-link">Scanning</Link>
            <Link to="/system" className="nav-link">System Health</Link>
          </div>
        </nav>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/models" element={<Models />} />
            <Route path="/scanning" element={<Scanning />} />
            <Route path="/system" element={<SystemHealth />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
