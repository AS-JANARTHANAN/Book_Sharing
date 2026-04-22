const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Book = require('./models/Book');
const Transaction = require('./models/Transaction');
const Rating = require('./models/Rating');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bookbridge';

const users = [
  {
    name: 'Arjun Sharma',
    email: 'arjun@example.com',
    password: 'password123',
    phone: '9876543210',
    city: 'Mumbai',
    pincode: '400001',
    trustScore: 4.5,
    totalRatings: 12
  },
  {
    name: 'Priya Patel',
    email: 'priya@example.com',
    password: 'password123',
    phone: '9812345678',
    city: 'Delhi',
    pincode: '110001',
    trustScore: 4.8,
    totalRatings: 20
  },
  {
    name: 'Rahul Verma',
    email: 'rahul@example.com',
    password: 'password123',
    phone: '9765432109',
    city: 'Bangalore',
    pincode: '560001',
    trustScore: 3.9,
    totalRatings: 7
  },
  {
    name: 'Sneha Nair',
    email: 'sneha@example.com',
    password: 'password123',
    phone: '9654321098',
    city: 'Hyderabad',
    pincode: '500001',
    trustScore: 4.2,
    totalRatings: 9
  },
  {
    name: 'Vikram Singh',
    email: 'vikram@example.com',
    password: 'password123',
    phone: '9543210987',
    city: 'Pune',
    pincode: '411001',
    trustScore: 4.0,
    totalRatings: 5
  }
];

const bookTemplates = [
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'Fiction',
    description: 'A magical story about following your dreams and listening to your heart. One of the best-selling books of all time.',
    condition: 'Like New',
    listingType: 'sale',
    sellPrice: 150,
    rentPricePerWeek: null,
    userIndex: 0,
    city: 'Mumbai'
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-Help',
    description: 'An easy and proven way to build good habits and break bad ones. Transformative book for personal development.',
    condition: 'Good',
    listingType: 'rent',
    sellPrice: null,
    rentPricePerWeek: 50,
    userIndex: 1,
    city: 'Delhi'
  },
  {
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    genre: 'Business',
    description: 'What the rich teach their kids about money that the poor and middle class do not. A financial literacy classic.',
    condition: 'Good',
    listingType: 'both',
    sellPrice: 200,
    rentPricePerWeek: 40,
    userIndex: 2,
    city: 'Bangalore'
  },
  {
    title: 'Harry Potter and the Philosopher\'s Stone',
    author: 'J.K. Rowling',
    genre: 'Fantasy & Sci-Fi',
    description: 'The book that started it all. Harry Potter discovers he\'s a wizard and begins his journey at Hogwarts.',
    condition: 'Like New',
    listingType: 'swap',
    sellPrice: null,
    rentPricePerWeek: null,
    userIndex: 3,
    city: 'Hyderabad'
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    genre: 'Business',
    description: 'Timeless lessons on wealth, greed, and happiness. A fresh take on personal finance and behavioral economics.',
    condition: 'New',
    listingType: 'sale',
    sellPrice: 299,
    rentPricePerWeek: null,
    userIndex: 4,
    city: 'Pune'
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    genre: 'History',
    description: 'From the Stone Age to the present, a sweeping history of humanity and what makes us the dominant species.',
    condition: 'Good',
    listingType: 'both',
    sellPrice: 350,
    rentPricePerWeek: 60,
    userIndex: 0,
    city: 'Mumbai'
  },
  {
    title: 'Wings of Fire',
    author: 'A.P.J. Abdul Kalam',
    genre: 'Biography',
    description: 'The inspiring autobiography of Dr. A.P.J. Abdul Kalam, one of India\'s greatest scientists and presidents.',
    condition: 'Fair',
    listingType: 'sale',
    sellPrice: 100,
    rentPricePerWeek: null,
    userIndex: 1,
    city: 'Delhi'
  },
  {
    title: 'The Lean Startup',
    author: 'Eric Ries',
    genre: 'Business',
    description: 'How today\'s entrepreneurs use continuous innovation to create radically successful businesses.',
    condition: 'Like New',
    listingType: 'rent',
    sellPrice: null,
    rentPricePerWeek: 70,
    userIndex: 2,
    city: 'Bangalore'
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    genre: 'Fiction',
    description: 'A Pulitzer Prize-winning novel about racial injustice and childhood innocence in the American South.',
    condition: 'Good',
    listingType: 'both',
    sellPrice: 180,
    rentPricePerWeek: 35,
    userIndex: 3,
    city: 'Hyderabad'
  },
  {
    title: 'Data Structures and Algorithms',
    author: 'Thomas H. Cormen',
    genre: 'Science & Technology',
    description: 'Introduction to Algorithms (CLRS) - The bible of computer science algorithms. Essential for every programmer.',
    condition: 'Good',
    listingType: 'rent',
    sellPrice: null,
    rentPricePerWeek: 100,
    userIndex: 4,
    city: 'Pune'
  },
  {
    title: 'Think and Grow Rich',
    author: 'Napoleon Hill',
    genre: 'Self-Help',
    description: 'The classic personal development and self-improvement book that has inspired millions to achieve financial success.',
    condition: 'Fair',
    listingType: 'sale',
    sellPrice: 99,
    rentPricePerWeek: null,
    userIndex: 0,
    city: 'Mumbai'
  },
  {
    title: 'The Five People You Meet in Heaven',
    author: 'Mitch Albom',
    genre: 'Fiction',
    description: 'A moving story about how our lives are connected and the meaning behind our existence on Earth.',
    condition: 'Like New',
    listingType: 'swap',
    sellPrice: null,
    rentPricePerWeek: null,
    userIndex: 1,
    city: 'Delhi'
  },
  {
    title: 'Zero to One',
    author: 'Peter Thiel',
    genre: 'Business',
    description: 'Notes on startups, or how to build the future. Peter Thiel\'s contrarian thinking on innovation and business.',
    condition: 'New',
    listingType: 'both',
    sellPrice: 399,
    rentPricePerWeek: 80,
    userIndex: 2,
    city: 'Bangalore'
  },
  {
    title: 'The God of Small Things',
    author: 'Arundhati Roy',
    genre: 'Fiction',
    description: 'Booker Prize-winning novel about the forbidden love between a woman belonging to the upper caste and an untouchable man.',
    condition: 'Good',
    listingType: 'sale',
    sellPrice: 199,
    rentPricePerWeek: null,
    userIndex: 3,
    city: 'Hyderabad'
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    genre: 'Self-Help',
    description: 'Rules for focused success in a distracted world. Learn to cultivate a deep work ethic and achieve peak productivity.',
    condition: 'Like New',
    listingType: 'rent',
    sellPrice: null,
    rentPricePerWeek: 55,
    userIndex: 4,
    city: 'Pune'
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Book.deleteMany({});
    await Transaction.deleteMany({});
    await Rating.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of users) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(userData.password, salt);
      const user = await User.create({
        name: userData.name,
        email: userData.email,
        passwordHash,
        phone: userData.phone,
        city: userData.city,
        pincode: userData.pincode,
        trustScore: userData.trustScore,
        totalRatings: userData.totalRatings
      });
      createdUsers.push(user);
    }
    console.log(`👤 Created ${createdUsers.length} users`);

    // Create admin
    const adminSalt = await bcrypt.genSalt(10);
    const adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', adminSalt);
    await User.create({
      name: 'BookBridge Admin',
      email: process.env.ADMIN_EMAIL || 'admin@bookbridge.com',
      passwordHash: adminHash,
      phone: '9000000000',
      city: 'Mumbai',
      isAdmin: true
    });
    console.log('🔑 Admin account created');

    // Create book listings
    const createdBooks = [];
    for (const bookData of bookTemplates) {
      const seller = createdUsers[bookData.userIndex];
      const book = await Book.create({
        title: bookData.title,
        author: bookData.author,
        genre: bookData.genre,
        description: bookData.description,
        condition: bookData.condition,
        listingType: bookData.listingType,
        sellPrice: bookData.sellPrice,
        rentPricePerWeek: bookData.rentPricePerWeek,
        photos: [],
        location: { city: bookData.city, pincode: seller.pincode },
        seller: seller._id,
        status: 'available'
      });
      createdBooks.push(book);
    }
    console.log(`📚 Created ${createdBooks.length} book listings`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('   Admin:  admin@bookbridge.com / Admin@123');
    users.forEach(u => console.log(`   User:   ${u.email} / ${u.password}`));

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
