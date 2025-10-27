const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const cookieParser = require('cookie-parser');
const { v4: uuidv4 } = require('uuid');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// visitor id cookie middleware
const COOKIE_NAME = process.env.COOKIE_NAME || 'visitorId';
const COOKIE_MAX = parseInt(process.env.COOKIE_MAX_AGE || '2592000000', 10); // 30 days

app.use((req, res, next) => {
  if (!req.cookies[COOKIE_NAME]) {
    const id = uuidv4();
    res.cookie(COOKIE_NAME, id, { maxAge: COOKIE_MAX, httpOnly: true });
    req.visitorId = id;
  } else {
    req.visitorId = req.cookies[COOKIE_NAME];
  }
  next();
});

// connect to MongoDB
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI not set in .env');
  process.exit(1);
}
mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error', err));

// routes
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/wishlist', require('./routes/wishlist'));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/admin.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
