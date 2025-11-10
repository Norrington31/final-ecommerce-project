// --- Import thư viện ---
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const PasswordHasher = require('./PasswordHasher');

// --- Khởi tạo ứng dụng ---
const app = express();
const hasher = new PasswordHasher(10);
const PORT = process.env.PORT || 8081;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitshoes';

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// --- Mongoose Schema & Model ---
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// === Product Schema ===
const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  title_vi: { type: String, required: true },
  price: { type: Number, required: true },
  oldPrice: { type: Number },
  currency: { type: String, default: 'VND' },
  description_vi: { type: String },
  images: { type: [String], default: [] },
  gender: { type: String, enum: ['male', 'female', 'unisex'], default: 'unisex' },
  createdAt: { type: Date, default: Date.now }
});
const Product = mongoose.model('Product', productSchema);

// --- Kết nối MongoDB ---
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// --- API: Đăng ký tài khoản ---
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin' });
    }

    const lowerEmail = String(email).trim().toLowerCase();
    const existingEmail = await User.findOne({ email: lowerEmail });
    console.log("Kết quả tìm email:", existingEmail);
    if (existingEmail) {
      return res.status(409).json({ success: false, message: 'Email đã tồn tại' });
    }

    const passwordHash = await hasher.hashPassword(password);
    const user = new User({
      name: String(name).trim(),
      email: lowerEmail,
      passwordHash
    });

    await user.save();
    return res.status(201).json({ success: true, message: 'Đăng ký thành công' });

  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email đã tồn tại' });
    }
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// --- API: Đăng nhập ---
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    const ok = await hasher.verifyPassword(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    return res.json({
      success: true,
      message: 'Đăng nhập thành công',
      user: { id: user._id, name: user.name, email: user.email }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// --- API: Thêm sản phẩm ---
app.post('/api/products/add', async (req, res) => {
  try {
    const { title, title_vi, price, oldPrice, currency, description_vi, images, gender } = req.body || {};
    if (!title || !title_vi || !price) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin sản phẩm' });
    }

    const product = new Product({
      title: String(title).trim(),
      title_vi: String(title_vi).trim(),
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : undefined,
      currency: currency || 'VND',
      description_vi: description_vi || '',
      images: Array.isArray(images) ? images : [],
      gender: gender || 'unisex'
    });

    await product.save();
    return res.status(201).json({ success: true, message: 'Thêm sản phẩm thành công', product });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// --- API: Danh sách sản phẩm ---
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: products });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// --- API: Chi tiết sản phẩm ---
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
    }
    return res.json({ success: true, data: product });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// --- Trả về file index.html cho các route khác ---
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// --- Khởi động server ---
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
