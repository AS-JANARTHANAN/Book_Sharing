const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Book title is required'],
    trim: true,
    maxlength: 200
  },
  author: {
    type: String,
    required: [true, 'Author name is required'],
    trim: true,
    maxlength: 100
  },
  genre: {
    type: String,
    required: [true, 'Genre is required'],
    enum: [
      'Fiction', 'Non-Fiction', 'Science & Technology', 'Self-Help',
      'Biography', 'History', 'Romance', 'Mystery & Thriller',
      'Fantasy & Sci-Fi', 'Sci-Fi', 'Children', 'Story Book', 'Academic', 'Business',
      'Health & Wellness', 'Religion & Spirituality', 'Arts & Photography',
      'Travel', 'Comics & Graphic Novels', 'Manga', 'Other'
    ]
  },
  description: {
    type: String,
    default: '',
    maxlength: 2000
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['New', 'Like New', 'Good', 'Fair']
  },
  listingType: {
    type: String,
    required: [true, 'Listing type is required'],
    enum: ['sale', 'rent', 'swap', 'both']
  },
  sellPrice: {
    type: Number,
    default: null,
    min: 0
  },
  rentPricePerWeek: {
    type: Number,
    default: null,
    min: 0
  },
  photos: [{
    type: String
  }],
  location: {
    city: { type: String, default: '' },
    pincode: { type: String, default: '' }
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'rented', 'sold', 'swapped'],
    default: 'available'
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Text index for search
bookSchema.index({ title: 'text', author: 'text', description: 'text' });

module.exports = mongoose.model('Book', bookSchema);
