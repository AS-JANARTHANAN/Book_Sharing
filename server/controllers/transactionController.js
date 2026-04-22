const Transaction = require('../models/Transaction');
const Book = require('../models/Book');

const User = require('../models/User');

// @desc  Create a transaction
// @route POST /api/transactions
exports.createTransaction = async (req, res) => {
  try {
    const { bookId, type, amount, dueDate, notes } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    if (book.status !== 'available') {
      return res.status(400).json({ message: 'Book is not available for transaction.' });
    }
    if (book.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot transact on your own book.' });
    }

    const transaction = await Transaction.create({
      buyer: req.user._id,
      seller: book.seller,
      book: bookId,
      type,
      amount: amount || 0,
      rentedOn: type === 'rental' ? new Date() : null,
      dueDate: type === 'rental' && dueDate ? new Date(dueDate) : null,
      notes: notes || ''
    });

    // Update book status
    if (type === 'sale') book.status = 'sold';
    else if (type === 'rental') book.status = 'rented';
    else if (type === 'swap') book.status = 'swapped';
    await book.save();

    // --- Wallet Logic ---
    const buyer = await User.findById(req.user._id);
    const seller = await User.findById(book.seller);
    let cashback = 0;
    
    if (amount && amount > 0) {
      cashback = amount * 0.02;
      buyer.walletBalance += cashback;
      await buyer.save();
    }

    if (type === 'rental') {
      const currentMonth = new Date().toISOString().slice(0, 7); // 'YYYY-MM'
      if (seller.lastRentalBonusMonth !== currentMonth) {
        seller.rentalsThisMonth = 0;
        seller.lastRentalBonusMonth = currentMonth;
      }
      seller.rentalsThisMonth += 1;
      
      if (seller.rentalsThisMonth === 10) {
        seller.walletBalance += 100;
      }
      await seller.save();
    }
    // --------------------

    await transaction.populate([
      { path: 'buyer', select: 'name email' },
      { path: 'seller', select: 'name email' },
      { path: 'book', select: 'title author photos' }
    ]);

    res.status(201).json({ message: 'Transaction created.', transaction, cashback });
  } catch (error) {
    console.error('createTransaction error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Cancel a rental transaction
// @route PUT /api/transactions/:id/cancel
exports.cancelRental = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });
    if (transaction.type !== 'rental') return res.status(400).json({ message: 'Only rentals can be cancelled.' });
    if (transaction.status !== 'ongoing') return res.status(400).json({ message: 'Transaction is already completed.' });
    
    if (transaction.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this rental.' });
    }

    transaction.cancellationRequested = true;
    transaction.cancelledOn = new Date();
    transaction.status = 'completed'; 
    await transaction.save();

    await Book.findByIdAndUpdate(transaction.book, { status: 'available' });

    res.json({ message: 'Rental cancelled successfully.', transaction });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Update transaction status (mark as returned/completed)
// @route PUT /api/transactions/:id
exports.updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });

    // Only seller can mark as returned
    const isSeller = transaction.seller.toString() === req.user._id.toString();
    const isBuyer = transaction.buyer.toString() === req.user._id.toString();
    if (!isSeller && !isBuyer) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    const { status, returnedOn } = req.body;
    if (status) transaction.status = status;
    if (returnedOn) {
      transaction.returnedOn = new Date(returnedOn);
      // Mark book as available again
      await Book.findByIdAndUpdate(transaction.book, { status: 'available' });
    }

    await transaction.save();
    res.json({ message: 'Transaction updated.', transaction });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get my transactions (as buyer or seller)
// @route GET /api/transactions/me
exports.getMyTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ buyer: req.user._id }, { seller: req.user._id }]
    })
      .sort({ createdAt: -1 })
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone')
      .populate('book', 'title author photos condition');

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
