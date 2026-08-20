import React, { useState, useEffect } from 'react';

const BorrowPage = () => {
  // State variables for form fields (Task 2: at least two state values)
  const [memberName, setMemberName] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [borrowDate, setBorrowDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  
  // Additional states for feedback and book dropdown options
  const [books, setBooks] = useState([]);
  const [submitStatus, setSubmitStatus] = useState({ success: null, message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch books list on mount to populate the select dropdown option list
  useEffect(() => {
    const loadBooks = async () => {
      try {
        const response = await fetch('/api/v1/books');
        if (response.ok) {
          const data = await response.json();
          setBooks(data);
        }
      } catch (err) {
        console.error('Error loading books list:', err);
      }
    };
    loadBooks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!memberName || !bookTitle || !borrowDate || !returnDate) {
      setSubmitStatus({ success: false, message: 'Please fill in all fields before submitting.' });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ success: null, message: '' });

    try {
      const response = await fetch('/api/v1/borrowings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          memberName,
          bookTitle,
          borrowDate,
          returnDate,
          status: 'borrowed'
        })
      });

      const result = await response.json();

      if (response.ok) {
        setSubmitStatus({ 
          success: true, 
          message: `Success! Borrowing record registered for ${memberName} borrowing "${bookTitle}".`
        });
        // Clear form
        setMemberName('');
        setBookTitle('');
        setBorrowDate('');
        setReturnDate('');
      } else {
        throw new Error(result.message || 'Failed to submit borrowing request');
      }
    } catch (err) {
      setSubmitStatus({ success: false, message: err.message || 'Error occurred.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page">
      <h2 className="page-title">Borrow Book Registry</h2>
      
      {submitStatus.message && (
        <div className={submitStatus.success ? 'success-message' : 'error-message'}>
          {submitStatus.message}
        </div>
      )}

      <div className="borrow-form-container">
        {/* Form - Task 2 */}
        <form onSubmit={handleSubmit} className="borrow-form">
          <div className="form-group">
            <label htmlFor="memberName">Member Name:</label>
            <input
              type="text"
              id="memberName"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Enter full name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="bookSelect">Select Book:</label>
            <select
              id="bookSelect"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              required
            >
              <option value="">-- Choose a book --</option>
              {books.map((b) => (
                <option key={b._id || b.isbn} value={b.title}>
                  {b.title} ({b.available ? 'Available' : 'Borrowed'})
                </option>
              ))}
              {/* Fallback to text option in case books database is empty or offline */}
              <option value="Custom Book">Type custom book name...</option>
            </select>
          </div>

          {/* Let user write custom book title if they select "Custom Book" or want custom entry */}
          {bookTitle === 'Custom Book' && (
            <div className="form-group">
              <label htmlFor="customBookTitle">Custom Book Title:</label>
              <input
                type="text"
                id="customBookTitle"
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Enter custom book title"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="borrowDate">Borrow Date:</label>
            <input
              type="date"
              id="borrowDate"
              value={borrowDate}
              onChange={(e) => setBorrowDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="returnDate">Return Date:</label>
            <input
              type="date"
              id="returnDate"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Register Borrowing'}
          </button>
        </form>

        {/* Live State Preview - Task 2 Requirement */}
        <div className="state-preview">
          <h3>Form Live Preview</h3>
          
          <div className="preview-item">
            <strong>Selected Book:</strong> {bookTitle || <span style={{color: '#999'}}>None selected</span>}
          </div>
          
          <div className="preview-item">
            <strong>Member Name:</strong> {memberName || <span style={{color: '#999'}}>No entry</span>}
          </div>
          
          <div className="preview-item">
            <strong>Borrow Date:</strong> {borrowDate || <span style={{color: '#999'}}>Not set</span>}
          </div>
          
          <div className="preview-item">
            <strong>Return Date:</strong> {returnDate || <span style={{color: '#999'}}>Not set</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BorrowPage;
