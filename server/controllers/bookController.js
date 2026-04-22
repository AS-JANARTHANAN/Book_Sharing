const Book = require('../models/Book');
const path = require('path');
const fs = require('fs');

// @desc  Get all books with filters, search, pagination
// @route GET /api/books
exports.getBooks = async (req, res) => {
  try {
    const {
      search, genre, listingType, condition, city,
      minPrice, maxPrice, sort, page = 1, limit = 12, status
    } = req.query;

    const query = {};

    // Status filter
    query.status = status || 'available';

    // Text search
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { author: { $regex: search.trim(), $options: 'i' } },
        { genre: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    // Genre filter
    if (genre) query.genre = genre;

    // Listing type filter
    if (listingType) query.listingType = listingType;

    // Condition filter
    if (condition) query.condition = condition;

    // City filter
    if (city) query['location.city'] = { $regex: city, $options: 'i' };

    // Price range filter
    if (minPrice || maxPrice) {
      const priceFilter = {};
      if (minPrice) priceFilter.$gte = Number(minPrice);
      if (maxPrice) priceFilter.$lte = Number(maxPrice);
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { sellPrice: priceFilter },
          { rentPricePerWeek: priceFilter }
        ]
      });
    }

    // Sort
    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { sellPrice: 1 };
    else if (sort === 'price_desc') sortOption = { sellPrice: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate('seller', 'name city trustScore'),
      Book.countDocuments(query)
    ]);

    res.json({
      books,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      }
    });
  } catch (error) {
    console.error('getBooks error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get single book by ID
// @route GET /api/books/:id
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('seller', 'name email city phone trustScore totalRatings createdAt');
    
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    // Increment view count
    book.views += 1;
    await book.save();

    // Get similar books
    const similar = await Book.find({
      _id: { $ne: book._id },
      genre: book.genre,
      status: 'available'
    })
      .limit(4)
      .populate('seller', 'name city');

    res.json({ book, similar });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Create a book listing
// @route POST /api/books
exports.createBook = async (req, res) => {
  try {
    const {
      title, author, genre, description, condition,
      listingType, sellPrice, rentPricePerWeek, city, pincode
    } = req.body;

    if (!title || !author || !genre || !condition || !listingType) {
      return res.status(400).json({ message: 'Title, author, genre, condition, and listing type are required.' });
    }

    // At least one price needed
    if ((listingType === 'sale' || listingType === 'both') && !sellPrice) {
      return res.status(400).json({ message: 'Sell price is required for sale listings.' });
    }
    if ((listingType === 'rent' || listingType === 'both') && !rentPricePerWeek) {
      return res.status(400).json({ message: 'Rent price is required for rent listings.' });
    }

    const photos = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      genre,
      description: description || '',
      condition,
      listingType,
      sellPrice: sellPrice ? Number(sellPrice) : null,
      rentPricePerWeek: rentPricePerWeek ? Number(rentPricePerWeek) : null,
      photos,
      location: { city: city || req.user.city || '', pincode: pincode || req.user.pincode || '' },
      seller: req.user._id
    });

    await book.populate('seller', 'name city trustScore');
    res.status(201).json({ message: 'Book listed successfully!', book });
  } catch (error) {
    console.error('createBook error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Update a book listing
// @route PUT /api/books/:id
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    if (book.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this listing.' });
    }

    const {
      title, author, genre, description, condition,
      listingType, sellPrice, rentPricePerWeek, city, pincode, status
    } = req.body;

    if (title) book.title = title.trim();
    if (author) book.author = author.trim();
    if (genre) book.genre = genre;
    if (description !== undefined) book.description = description;
    if (condition) book.condition = condition;
    if (listingType) book.listingType = listingType;
    if (sellPrice !== undefined) book.sellPrice = sellPrice ? Number(sellPrice) : null;
    if (rentPricePerWeek !== undefined) book.rentPricePerWeek = rentPricePerWeek ? Number(rentPricePerWeek) : null;
    if (city) book.location.city = city;
    if (pincode) book.location.pincode = pincode;
    if (status) book.status = status;

    // Handle new photos
    if (req.files && req.files.length > 0) {
      const newPhotos = req.files.map(f => `/uploads/${f.filename}`);
      book.photos = [...book.photos, ...newPhotos].slice(0, 3); // max 3
    }

    await book.save();
    await book.populate('seller', 'name city trustScore');
    res.json({ message: 'Book updated successfully!', book });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Delete a book listing
// @route DELETE /api/books/:id
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    const isOwner = book.seller.toString() === req.user._id.toString();
    const isAdmin = req.user.isAdmin;
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this listing.' });
    }

    // Delete associated photos from disk
    book.photos.forEach(photoPath => {
      const fullPath = path.join(__dirname, '..', photoPath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    });

    await book.deleteOne();
    res.json({ message: 'Book listing deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get books by user ID
// @route GET /api/books/user/:userId
exports.getBooksByUser = async (req, res) => {
  try {
    const books = await Book.find({ seller: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('seller', 'name city');
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
