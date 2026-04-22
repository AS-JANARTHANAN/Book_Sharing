const User = require('../models/User');
const Book = require('../models/Book');

// @desc  Get user by ID (public profile)
// @route GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash -wishlist -isAdmin');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Update current user profile
// @route PUT /api/users/me
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, city, pincode, bio } = req.body;
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (phone !== undefined) updateData.phone = phone;
    if (city !== undefined) updateData.city = city;
    if (pincode !== undefined) updateData.pincode = pincode;
    if (bio !== undefined) updateData.bio = bio;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    res.json({ message: 'Profile updated successfully.', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get my wishlist
// @route GET /api/users/me/wishlist
exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'wishlist',
        populate: { path: 'seller', select: 'name city' }
      });
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Add book to wishlist
// @route POST /api/users/me/wishlist/:bookId
exports.addToWishlist = async (req, res) => {
  try {
    const { bookId } = req.params;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    const user = await User.findById(req.user._id);
    if (user.wishlist.includes(bookId)) {
      return res.status(400).json({ message: 'Book already in wishlist.' });
    }

    user.wishlist.push(bookId);
    await user.save();
    res.json({ message: 'Book added to wishlist.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Remove book from wishlist
// @route DELETE /api/users/me/wishlist/:bookId
exports.removeFromWishlist = async (req, res) => {
  try {
    const { bookId } = req.params;
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { wishlist: bookId }
    });
    res.json({ message: 'Book removed from wishlist.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
