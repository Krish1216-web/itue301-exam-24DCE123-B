import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';

const BooksPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        // We use relative path because Vite config defines a proxy to http://localhost:5000
        // But to be completely safe in all environments, we can check window.location or use local fallback
        const response = await fetch('/api/v1/books');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch books: Status ${response.status}`);
        }
        
        const booksData = await response.json();
        setData(booksData);
        setError(null);
      } catch (err) {
        console.error('Error fetching books:', err);
        setError(err.message || 'Something went wrong while loading books.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  return (
    <div className="page">
      <h2 className="page-title">Catalog Books</h2>
      
      {loading && <div className="loading">⏳ Loading books, please wait...</div>}
      
      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
          <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>
            Ensure your backend server is running on port 5000 (`node server.js` inside the backend directory).
          </p>
        </div>
      )}
      
      {!loading && !error && data.length === 0 && (
        <p>No books available in the catalog.</p>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="books-grid">
          {data.map((book) => (
            <BookCard
              key={book._id || book.isbn}
              title={book.title}
              author={book.author}
              category={book.category}
              available={book.available}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BooksPage;
