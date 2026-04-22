const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createSwapOffer, updateSwapOffer, getMySwapOffers } = require('../controllers/swapController');

router.post('/', auth, createSwapOffer);
router.put('/:id', auth, updateSwapOffer);
router.get('/me', auth, getMySwapOffers);

module.exports = router;
