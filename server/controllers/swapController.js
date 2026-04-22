const SwapOffer = require('../models/SwapOffer');
const Book = require('../models/Book');

// @desc  Send a swap offer
// @route POST /api/swap
exports.createSwapOffer = async (req, res) => {
  try {
    const { offeredBookId, wantedBookId, message } = req.body;

    const offeredBook = await Book.findById(offeredBookId);
    const wantedBook = await Book.findById(wantedBookId);

    if (!offeredBook || !wantedBook) {
      return res.status(404).json({ message: 'One or both books not found.' });
    }
    if (offeredBook.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only offer books you own.' });
    }
    if (wantedBook.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot swap with your own book.' });
    }
    if (!['swap', 'both'].includes(wantedBook.listingType)) {
      return res.status(400).json({ message: 'That book is not available for swap.' });
    }

    const offer = await SwapOffer.create({
      offeredBy: req.user._id,
      offeredBook: offeredBookId,
      wantedBook: wantedBookId,
      message: message || ''
    });

    await offer.populate([
      { path: 'offeredBy', select: 'name city' },
      { path: 'offeredBook', select: 'title author photos condition' },
      { path: 'wantedBook', select: 'title author photos condition seller' }
    ]);

    res.status(201).json({ message: 'Swap offer sent!', offer });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Accept or decline a swap offer
// @route PUT /api/swap/:id
exports.updateSwapOffer = async (req, res) => {
  try {
    const offer = await SwapOffer.findById(req.params.id)
      .populate('wantedBook');

    if (!offer) return res.status(404).json({ message: 'Swap offer not found.' });

    // Only the owner of wantedBook can accept/decline
    if (offer.wantedBook.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to respond to this offer.' });
    }

    const { status } = req.body;
    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or declined.' });
    }

    offer.status = status;
    await offer.save();

    if (status === 'accepted') {
      // Mark both books as swapped
      await Promise.all([
        Book.findByIdAndUpdate(offer.offeredBook, { status: 'swapped' }),
        Book.findByIdAndUpdate(offer.wantedBook._id, { status: 'swapped' })
      ]);
    }

    res.json({ message: `Swap offer ${status}.`, offer });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc  Get my swap offers (sent and received)
// @route GET /api/swap/me
exports.getMySwapOffers = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const [sent, received] = await Promise.all([
      SwapOffer.find({ offeredBy: userId })
        .populate('offeredBook', 'title author photos condition')
        .populate({ path: 'wantedBook', populate: { path: 'seller', select: 'name city' } })
        .sort({ createdAt: -1 }),
      SwapOffer.find()
        .populate({ path: 'wantedBook', match: { seller: userId } })
        .populate('offeredBook', 'title author photos condition')
        .populate('offeredBy', 'name city phone')
        .sort({ createdAt: -1 })
        .then(offers => offers.filter(o => o.wantedBook)) // filter out non-matching
    ]);

    res.json({ sent, received });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
