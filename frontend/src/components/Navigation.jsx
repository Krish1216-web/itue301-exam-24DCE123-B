import React from 'react';
import { NavLink } from 'react-router-dom';

const Navigation = () => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">📚 Library Manager</div>
      <div className="nav-links">
        <NavLink 
          to="/" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Home
        </NavLink>
        <NavLink 
          to="/books" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Books
        </NavLink>
        <NavLink 
          to="/borrow" 
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Borrow Book
        </NavLink>
      </div>
    </nav>
  );
};

export default Navigation;
