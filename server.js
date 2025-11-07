// // Simple Express server with MongoDB for register/login (serves static files too)
// const path = require('path');
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const PasswordHasher = require('./PasswordHasher');

// const app = express();
// const hasher = new PasswordHasher(10);
// const PORT = process.env.PORT || 8081;
// const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitshoes';

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.static(path.join(__dirname)));

// // Mongoose schema + model
// const userSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   email: { type: String, required: true, unique: true, index: true },
//   passwordHash: { type: String, required: true },
//   createdAt: { type: Date, default: Date.now }
// });
// const User = mongoose.model('User', userSchema);

// // Connect MongoDB
// mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
//   .then(() => console.log('MongoDB connected'))
//   .catch(err => {
//     console.error('MongoDB connection error:', err);
//     process.exit(1);
//   });

// // POST /api/register
// app.post('/api/register', async (req, res) => {
//   try {
//     const { name, email, password } = req.body || {};
//     if (!name || !email || !password) return res.status(400).json({ success:false, message:'Thiếu thông tin' });

//     const lowerEmail = String(email).trim().toLowerCase();
//     const existing = await User.findOne({ email: lowerEmail });
//     if (existing) return res.status(409).json({ success:false, message:'Email đã tồn tại' });

//     const passwordHash = await hasher.hashPassword(password);
//     const user = new User({ name: String(name).trim(), email: lowerEmail, passwordHash });
//     await user.save();

//     return res.status(201).json({ success:true, message:'Đăng ký thành công' });
//   } catch (err) {
//     console.error(err);
//     // duplicate key race
//     if (err.code === 11000) return res.status(409).json({ success:false, message:'Email đã tồn tại' });
//     return res.status(500).json({ success:false, message:'Lỗi server' });
//   }
// });

// // POST /api/login
// app.post('/api/login', async (req, res) => {
//   try {
//     const { email, password } = req.body || {};
//     if (!email || !password) return res.status(400).json({ success:false, message:'Thiếu thông tin' });

//     const user = await User.findOne({ email: String(email).trim().toLowerCase() });
//     if (!user) return res.status(401).json({ success:false, message:'Email hoặc mật khẩu không đúng' });

//     const ok = await hasher.verifyPassword(password, user.passwordHash);
//     if (!ok) return res.status(401).json({ success:false, message:'Email hoặc mật khẩu không đúng' });

//     // For now return minimal user info; in production return JWT/session cookie
//     return res.json({ success:true, message:'Đăng nhập thành công', user: { id: user._id, name: user.name, email: user.email } });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ success:false, message:'Lỗi server' });
//   }
// });

// // Serve index.html for other routes (optional)
// app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// // Start server
// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

// Simple Express server with MongoDB for register/login (serves static files too)
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const PasswordHasher = require('./PasswordHasher');

const app = express();
const hasher = new PasswordHasher(10);
const PORT = process.env.PORT || 8081;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitshoes';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Mongoose schema + model
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// Connect MongoDB
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// POST /api/register
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin' });
    }

    const lowerEmail = String(email).trim().toLowerCase();

    // ❌ Không kiểm tra trùng tên
    // ✅ Chỉ kiểm tra trùng email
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

// POST /api/login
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

    // ✅ Trả thông tin user tối thiểu (chưa JWT)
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

// Serve index.html cho các route còn lại
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// Start server
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
