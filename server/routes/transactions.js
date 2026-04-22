const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createTransaction, updateTransaction, getMyTransactions, cancelRental } = require('../controllers/transactionController');

router.post('/', auth, createTransaction);
router.put('/:id', auth, updateTransaction);
router.put('/:id/cancel', auth, cancelRental);
router.get('/me', auth, getMyTransactions);

module.exports = router;
