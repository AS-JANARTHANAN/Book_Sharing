const Rating = require('../models/Rating');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc  Submit a rating
// @route POST /api/ratings
exports.createRating = async (req, res) => {
  try {
    const { transactionId, rateeId, stars, comment } = req.body;

    if (!transactionId || !rateeId || !stars) {
      return res.status(400).json({ message: 'Transaction ID, ratee, and stars are required.' });
    }

    if (stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'Stars must be between 1 and 5.' });
    }

    // Verify transaction exists and involves this user
    const transaction = await Transaction.findById(transactionId);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });

    const isBuyer = transaction.buyer.toString() === req.user._id.toString();
    const isSeller = transaction.seller.toString() === req.user._id.toString();
    if (!isBuyer && !isSeller) {
      return res.status(403).json({ message: 'You are not part of this transaction.' });
    }

    // Check if already rated
    const existing = await Rating.findOne({ rater: req.user._id, transaction: transactionId });
    if (existing) {
      return res.status(400).json({ message: 'You have already rated this transaction.' });
    }

    const rating = await Rating.create({
      rater: req.user._id,
      ratee: rateeId,
      transaction: transactionId,
      stars: Number(stars),
      comment: comment || ''
    });

    // Update ratee's trust score
    const allRatings = await Rating.find({ ratee: rateeId });
    const avgScore = allRatings.reduce((sum, r) => sum + r.stars, 0) / allRatings.length;
    await User.findByIdAndUpdate(rateeId, {
      trustScore: Math.round(avgScore * 10) / 10,
      totalRatings: allRatings.length
    });

    res.status(201).json({ message: 'Rating submitted successfully.', rating });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already rated this transaction.' });
    }
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get ratings for a user
// @route GET /api/ratings/user/:id
exports.getUserRatings = async (req, res) => {
  try {
    const ratings = await Rating.find({ ratee: req.params.id })
      .sort({ createdAt: -1 })
      .populate('rater', 'name avatar');
    res.json(ratings);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
