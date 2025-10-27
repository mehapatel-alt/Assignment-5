const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// get cart for visitor
router.get('/', async (req, res) => {
  const vid = req.visitorId;
  let cart = await Cart.findOne({ visitorId: vid }).populate('items.productId');
  if (!cart) return res.json({ items: [] });
  // format items with product details
  const items = cart.items.map(i => ({ product: i.productId, qty: i.qty }));
  res.json({ items });
});

// add item (body: productId, qty)
router.post('/', async (req, res) => {
  const vid = req.visitorId;
  const { productId, qty } = req.body;
  if (!productId) return res.status(400).json({ error: 'productId required' });
  let cart = await Cart.findOne({ visitorId: vid });
  if (!cart) cart = new Cart({ visitorId: vid, items: [] });
  const idx = cart.items.findIndex(i => i.productId.toString() === productId);
  if (idx === -1) cart.items.push({ productId, qty: qty ? parseInt(qty) : 1 });
  else cart.items[idx].qty = cart.items[idx].qty + (qty ? parseInt(qty) : 1);
  cart.updatedAt = new Date();
  await cart.save();
  cart = await cart.populate('items.productId');
  res.json({ items: cart.items.map(i => ({ product: i.productId, qty: i.qty })) });
});

// update qty
router.put('/', async (req, res) => {
  const vid = req.visitorId;
  const { productId, qty } = req.body;
  if (!productId) return res.status(400).json({ error: 'productId required' });
  let cart = await Cart.findOne({ visitorId: vid });
  if (!cart) return res.status(404).json({ error: 'Cart not found' });
  const idx = cart.items.findIndex(i => i.productId.toString() === productId);
  if (idx === -1) return res.status(404).json({ error: 'Item not in cart' });
  cart.items[idx].qty = qty ? parseInt(qty) : cart.items[idx].qty;
  if (cart.items[idx].qty <= 0) cart.items.splice(idx,1);
  cart.updatedAt = new Date();
  await cart.save();
  cart = await cart.populate('items.productId');
  res.json({ items: cart.items.map(i => ({ product: i.productId, qty: i.qty })) });
});

// remove item
router.delete('/:productId', async (req, res) => {
  const vid = req.visitorId;
  const { productId } = req.params;
  let cart = await Cart.findOne({ visitorId: vid });
  if (!cart) return res.status(404).json({ error: 'Cart not found' });
  cart.items = cart.items.filter(i => i.productId.toString() !== productId);
  cart.updatedAt = new Date();
  await cart.save();
  res.json({ message: 'Removed' });
});

// clear cart
router.post('/clear', async (req, res) => {
  const vid = req.visitorId;
  await Cart.findOneAndDelete({ visitorId: vid });
  res.json({ message: 'Cleared' });
});

module.exports = router;
