const mongoose = require('mongoose');

const borrowingSchema = new mongoose.Schema({
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Member',
    required: [true, 'Member reference ID is required']
  },
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book reference ID is required']
  },
  borrowDate: {
    type: Date,
    required: [true, 'Borrow date is required']
  },
  returnDate: {
    type: Date,
    required: [true, 'Return date is required']
  },
  status: {
    type: String,
    enum: {
      values: ['borrowed', 'returned', 'overdue'],
      message: '{VALUE} is not a valid borrowing status. Must be borrowed, returned, or overdue.'
    },
    default: 'borrowed'
  }
}, { timestamps: true });

module.exports = mongoose.model('Borrowing', borrowingSchema);
