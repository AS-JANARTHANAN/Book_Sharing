const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getBooks, getBookById, createBook,
  updateBook, deleteBook, getBooksByUser
} = require('../controllers/bookController');

router.get('/', getBooks);
router.get('/user/:userId', getBooksByUser);
router.get('/:id', getBookById);
router.post('/', auth, upload.array('photos', 3), createBook);
router.put('/:id', auth, upload.array('photos', 3), updateBook);
router.delete('/:id', auth, deleteBook);

module.exports = router;
