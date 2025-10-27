import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Backend from './pages/Backend';
import Connect from './pages/Connect';
import SystemInfo from './pages/SystemInfo';

const App = () => {
  return (
    <div style={{ display: 'flex', height: '100vh'  , background: '#eaeaea', padding: '0', margin: '0' }}>
      <Sidebar />
      <div style={{ flex: 1, padding: '0px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/backend" element={<Backend />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/system-info" element={<SystemInfo />} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
