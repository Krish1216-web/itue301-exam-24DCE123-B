import React from 'react';

const HomePage = () => {
  return (
    <div className="page">
      <div className="home-content">
        <h2>Welcome to Charotar Library Management System</h2>
        <p>
          A simple, fast solution to browse books, manage borrowing records, and check availability in real time.
        </p>
        
        <div className="feature-cards">
          <div className="feature-card">
            <h3>📖 Browse Books</h3>
            <p>View our database of technical, software design, and programming books.</p>
          </div>
          <div className="feature-card">
            <h3>📝 Borrow Registry</h3>
            <p>Register book lending and track return schedules for college members.</p>
          </div>
          <div className="feature-card">
            <h3>⚡ Live Tracking</h3>
            <p>Real-time status updates with backend persistence integration.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
