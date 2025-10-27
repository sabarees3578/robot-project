import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();

  const navItem = (to, label) => (
    <Link to={to} style={{
      padding: '15px',
      color: location.pathname === to ? '#fff' : '#ccc',
      background: location.pathname === to ? '#444' : 'transparent',
      textDecoration: 'none',
      display: 'block'
    }}>
      {label}
    </Link>
  );

  return (
    <div style={{
      width: '200px',
      height: '100vh',
      background: '#222',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      paddingTop: '20px'
    }}>
      {navItem('/', 'Home')}
      {navItem('/backend', 'Back End')}
      {navItem('/connect', 'Connect')}
      {navItem('/system-info', 'System Info')}
    </div>
  );
};

export default Sidebar;
