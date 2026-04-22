const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { getStats, getAllListings, deleteListing, getAllUsers, deleteUser } = require('../controllers/adminController');

router.use(auth, admin);

router.get('/stats', getStats);
router.get('/listings', getAllListings);
router.delete('/listings/:id', deleteListing);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);

module.exports = router;
