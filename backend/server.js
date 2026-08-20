require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const requestLogger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');

// Import Mongoose Models
const Book = require('./models/Book');
const Member = require('./models/Member');
const Borrowing = require('./models/Borrowing');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Apply Custom Request Logger Globally (Task 3)
app.use(requestLogger);

// In-Memory Data Fallback (Task 3 & 4 fallback)
const inMemoryBooks = [
  { _id: "b1", title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Computer Science", available: true, isbn: "9780262033848" },
  { _id: "b2", title: "Clean Code", author: "Robert C. Martin", category: "Software Engineering", available: false, isbn: "9780132350884" },
  { _id: "b3", title: "JavaScript: The Good Parts", author: "Douglas Crockford", category: "Web Development", available: true, isbn: "9780596517748" },
  { _id: "b4", title: "Design Patterns", author: "Erich Gamma", category: "Software Engineering", available: true, isbn: "9780201633610" }
];

const inMemoryBorrowings = [
  { _id: "w1", memberName: "Alice Smith", bookTitle: "Clean Code", borrowDate: "2026-08-10", returnDate: "2026-08-25", status: "borrowed" }
];

// Connect to MongoDB using Mongoose (Task 5)
let isMongoConnected = false;
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library_db')
  .then(async () => {
    console.log('Successfully connected to MongoDB.');
    isMongoConnected = true;

    // Seed initial data if DB is empty
    try {
      const bookCount = await Book.countDocuments();
      if (bookCount === 0) {
        await Book.insertMany(inMemoryBooks.map(b => ({ ...b, _id: undefined })));
        console.log('Seeded initial books into MongoDB.');
      }
      
      const memberCount = await Member.countDocuments();
      if (memberCount === 0) {
        await Member.create({
          name: "Alice Smith",
          email: "alice.smith@example.com",
          phone: "1234567890",
          department: "Information Technology"
        });
        console.log('Seeded initial member into MongoDB.');
      }
    } catch (err) {
      console.error('Error seeding initial data:', err.message);
    }
  })
  .catch(err => {
    console.error('Could not connect to MongoDB. Falling back to In-Memory mode.', err.message);
    isMongoConnected = false;
  });

// --- REST Endpoints (Task 3) ---

// 1. GET /api/v1/books - Return all books (Task 3 & 4)
app.get('/api/v1/books', async (req, res, next) => {
  try {
    if (isMongoConnected) {
      const dbBooks = await Book.find({});
      return res.status(200).json(dbBooks);
    } else {
      // Fallback
      return res.status(200).json(inMemoryBooks);
    }
  } catch (err) {
    next(err);
  }
});

// 2. GET /api/v1/borrowings - Return all borrowing records (Task 3)
app.get('/api/v1/borrowings', async (req, res, next) => {
  try {
    if (isMongoConnected) {
      // Populate references to get details of member and book
      const dbBorrowings = await Borrowing.find({})
        .populate('memberId')
        .populate('bookId');
      return res.status(200).json(dbBorrowings);
    } else {
      // Fallback
      return res.status(200).json(inMemoryBorrowings);
    }
  } catch (err) {
    next(err);
  }
});

// 3. POST /api/v1/borrowings - Create a new borrowing record (Task 3 & 5 integration)
app.post('/api/v1/borrowings', async (req, res, next) => {
  try {
    const { memberName, bookTitle, borrowDate, returnDate, status, memberId, bookId } = req.body;

    if (isMongoConnected) {
      let finalMemberId = memberId;
      let finalBookId = bookId;

      // If the incoming request has text strings from the React form, resolve them to IDs
      if (!finalMemberId && memberName) {
        let member = await Member.findOne({ name: memberName });
        if (!member) {
          // Dynamically create a member to avoid missing constraints
          member = await Member.create({
            name: memberName,
            email: `${memberName.replace(/\s+/g, '').toLowerCase()}_${Date.now()}@example.com`,
            phone: '0000000000',
            department: 'General'
          });
        }
        finalMemberId = member._id;
      }

      if (!finalBookId && bookTitle) {
        let book = await Book.findOne({ title: bookTitle });
        if (!book) {
          // Dynamically create a book to avoid missing constraints
          book = await Book.create({
            title: bookTitle,
            author: 'Unknown Author',
            category: 'General',
            isbn: `ISBN-${Date.now()}`,
            available: false
          });
        } else {
          // Mark the book as unavailable
          book.available = false;
          await book.save();
        }
        finalBookId = book._id;
      }

      // If we still lack IDs, validation error will trigger
      const newBorrowing = new Borrowing({
        memberId: finalMemberId,
        bookId: finalBookId,
        borrowDate,
        returnDate,
        status: status || 'borrowed'
      });

      const savedBorrowing = await newBorrowing.save();
      
      // Populate before sending back
      const populated = await Borrowing.findById(savedBorrowing._id)
        .populate('memberId')
        .populate('bookId');

      return res.status(201).json(populated);
    } else {
      // In-Memory Mode Fallback
      if (!memberName || !bookTitle || !borrowDate || !returnDate) {
        const err = new Error('Validation Error: Missing required borrowing details');
        err.statusCode = 400;
        return next(err);
      }

      const newBorrowingRecord = {
        _id: `w_${Date.now()}`,
        memberName,
        bookTitle,
        borrowDate,
        returnDate,
        status: status || 'borrowed'
      };
      
      // Update in-memory book availability
      const book = inMemoryBooks.find(b => b.title.toLowerCase() === bookTitle.toLowerCase());
      if (book) {
        book.available = false;
      }

      inMemoryBorrowings.push(newBorrowingRecord);
      return res.status(201).json(newBorrowingRecord);
    }
  } catch (err) {
    // Passes to global error-handling middleware
    next(err);
  }
});


// --- MongoDB Validation and Operation Demonstrations (Task 5) ---

// Test Route 1: Demonstrate a successful MongoDB flow
app.get('/api/v1/test/db-success', async (req, res, next) => {
  if (!isMongoConnected) {
    return res.status(503).json({ success: false, message: 'MongoDB not connected' });
  }
  try {
    // 1. Create a Test Member
    const testMember = await Member.create({
      name: "John Tester",
      email: `john_${Date.now()}@test.com`,
      phone: "9876543210",
      department: "Computer Engineering"
    });

    // 2. Create a Test Book
    const testBook = await Book.create({
      title: `Node.js Handbook ${Date.now()}`,
      author: "Flavio Copes",
      category: "Web Development",
      isbn: `ISBN-${Date.now()}`,
      available: true
    });

    // 3. Create a Test Borrowing
    const testBorrow = await Borrowing.create({
      memberId: testMember._id,
      bookId: testBook._id,
      borrowDate: new Date(),
      returnDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days later
      status: "borrowed"
    });

    res.status(201).json({
      success: true,
      message: "Successfully demonstrated database schema creation and relationships!",
      data: {
        member: testMember,
        book: testBook,
        borrowing: testBorrow
      }
    });
  } catch (err) {
    next(err);
  }
});

// Test Route 2: Demonstrate Validation Failure (Task 5 Requirement)
// Examples: missing required fields or invalid enum status
app.get('/api/v1/test/db-fail-validation', async (req, res, next) => {
  if (!isMongoConnected) {
    return res.status(503).json({ success: false, message: 'MongoDB not connected' });
  }
  try {
    // Attempting to create a Borrowing document with:
    // - Missing memberId
    // - Missing bookId
    // - Invalid status value
    const invalidBorrowing = new Borrowing({
      borrowDate: new Date(),
      returnDate: new Date(),
      status: "invalid-status-value" // Invalid Enum Status
    });

    // This will trigger the schema validation failure
    await invalidBorrowing.save();

    // If it somehow passes, return success
    res.status(200).json({ success: true, data: invalidBorrowing });
  } catch (err) {
    // Catch block routes it to global error handler
    next(err);
  }
});


// Register Global Error Handling Middleware (Task 3)
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open in browser: http://localhost:${PORT}/api/v1/books`);
});
