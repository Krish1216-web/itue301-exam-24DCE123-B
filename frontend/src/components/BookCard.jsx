import React from 'react';

const BookCard = ({ title, author, category, available }) => {
  return (
    <div className="book-card">
      <div>
        <h3 className="book-card-title">{title}</h3>
        <p className="book-card-author">By: {author}</p>
        <div className="book-card-category">{category}</div>
      </div>
      
      <div className={`availability-badge ${available ? 'available' : 'unavailable'}`}>
        {available ? 'Available' : 'Not Available'}
      </div>
    </div>
  );
};

export default BookCard;
