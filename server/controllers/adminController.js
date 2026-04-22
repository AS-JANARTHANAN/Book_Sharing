const User = require('../models/User');
const Book = require('../models/Book');
const Transaction = require('../models/Transaction');
const Rating = require('../models/Rating');
const path = require('path');
const fs = require('fs');

// @desc  Get admin stats
// @route GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalListings, totalTransactions, rentals, sales] = await Promise.all([
      User.countDocuments({ isAdmin: false }),
      Book.countDocuments(),
      Transaction.countDocuments(),
      Transaction.countDocuments({ type: 'rental' }),
      Transaction.countDocuments({ type: 'sale' })
    ]);

    const recentListings = await Book.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('seller', 'name email');

    const recentUsers = await User.find({ isAdmin: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('-passwordHash');

    res.json({
      stats: { totalUsers, totalListings, totalTransactions, rentals, sales },
      recentListings,
      recentUsers
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get all listings (admin)
// @route GET /api/admin/listings
exports.getAllListings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }

    const [books, total] = await Promise.all([
      Book.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .populate('seller', 'name email city'),
      Book.countDocuments(query)
    ]);

    res.json({ books, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Delete a listing (admin)
// @route DELETE /api/admin/listings/:id
exports.deleteListing = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    book.photos.forEach(photoPath => {
      const fullPath = path.join(__dirname, '..', photoPath);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    });

    await book.deleteOne();
    res.json({ message: 'Listing deleted by admin.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get all users (admin)
// @route GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { isAdmin: false };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .select('-passwordHash'),
      User.countDocuments(query)
    ]);

    res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Delete a user (admin)
// @route DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
