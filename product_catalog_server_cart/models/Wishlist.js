const mongoose = require('mongoose');
const WishItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }
}, { _id: false });

const WishlistSchema = new mongoose.Schema({
  visitorId: { type: String, required: true, index: true },
  items: [WishItemSchema],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Wishlist', WishlistSchema);
