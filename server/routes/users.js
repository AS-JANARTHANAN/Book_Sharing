const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getUserById,
  updateProfile,
  getWishlist,
  addToWishlist,
  removeFromWishlist
} = require('../controllers/userController');

router.get('/me/wishlist', auth, getWishlist);
router.post('/me/wishlist/:bookId', auth, addToWishlist);
router.delete('/me/wishlist/:bookId', auth, removeFromWishlist);
router.put('/me', auth, updateProfile);
router.get('/:id', getUserById);

module.exports = router;
