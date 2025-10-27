const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// get wishlist for visitor
router.get('/', async (req, res) => {
  const vid = req.visitorId;
  let w = await Wishlist.findOne({ visitorId: vid }).populate('items.productId');
  if (!w) return res.json({ items: [] });
  res.json({ items: w.items.map(i => ({ product: i.productId })) });
});

// add item
router.post('/', async (req, res) => {
  const vid = req.visitorId;
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: 'productId required' });
  let w = await Wishlist.findOne({ visitorId: vid });
  if (!w) w = new Wishlist({ visitorId: vid, items: [] });
  const exists = w.items.find(i => i.productId.toString() === productId);
  if (!exists) w.items.push({ productId });
  w.updatedAt = new Date();
  await w.save();
  w = await w.populate('items.productId');
  res.json({ items: w.items.map(i => ({ product: i.productId })) });
});

// remove item
router.delete('/:productId', async (req, res) => {
  const vid = req.visitorId;
  const { productId } = req.params;
  let w = await Wishlist.findOne({ visitorId: vid });
  if (!w) return res.status(404).json({ error: 'Wishlist not found' });
  w.items = w.items.filter(i => i.productId.toString() !== productId);
  w.updatedAt = new Date();
  await w.save();
  res.json({ message: 'Removed' });
});

module.exports = router;
