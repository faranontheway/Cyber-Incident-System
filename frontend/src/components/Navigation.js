import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navigation.css';

function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/dashboard" className="nav-logo">
          🛡️ Cyber Incident System
        </Link>

        <div className="nav-menu">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/cases" className="nav-link">Cases</Link>
          <Link to="/cases/new" className="nav-link">New Case</Link>
          {user?.role === 'admin' && (
            <Link to="/users" className="nav-link">Users</Link>
          )}
        </div>

        <div className="nav-right">
          <Link to="/profile" className="nav-profile">
            <span className="nav-username">{user?.fullName}</span>
            <span className="nav-role">{user?.role}</span>
          </Link>
          <button onClick={handleLogout} className="nav-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
