const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  type: {
    type: String,
    enum: ['sale', 'rental', 'swap'],
    required: true
  },
  amount: {
    type: Number,
    default: 0
  },
  rentedOn: {
    type: Date,
    default: null
  },
  dueDate: {
    type: Date,
    default: null
  },
  returnedOn: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['ongoing', 'completed'],
    default: 'ongoing'
  },
  notes: {
    type: String,
    default: ''
  },
  cancellationRequested: {
    type: Boolean,
    default: false
  },
  cancelledOn: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Transaction', transactionSchema);
