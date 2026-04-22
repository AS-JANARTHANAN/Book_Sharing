const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createRating, getUserRatings } = require('../controllers/ratingController');

router.post('/', auth, createRating);
router.get('/user/:id', getUserRatings);

module.exports = router;
