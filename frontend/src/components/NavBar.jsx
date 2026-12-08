import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="navbar-brand">
          <span className="brand-mark">M+</span>
          <span>MediSlot Clinic</span>
        </NavLink>

        {token && (
          <>
            <nav className="navbar-links" aria-label="Primary Navigation">
              {role !== 'doctor' && (
                <>
                  <NavLink
                    to="/book"
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  >
                    Book Appointment
                  </NavLink>
                  <NavLink
                    to="/my-appointments"
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  >
                    My Appointments
                  </NavLink>
                </>
              )}
              {role === 'doctor' && (
                <NavLink
                  to="/doctor"
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                >
                  Doctor Panel
                </NavLink>
              )}
            </nav>

            <div className="navbar-user">
              <div className="user-pill">
                <span>{user?.name || 'User'}</span>
                <span className="role-chip">{role}</span>
              </div>
              <button type="button" className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

export default NavBar;
