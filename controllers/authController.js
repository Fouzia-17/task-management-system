const User = require('../models/userModel');
const { signToken } = require('../middleware/authMiddleware');

const authResponse = (user, message, status, res) => {
  const token = signToken(user._id);
  return res.status(status).json({
    success: true,
    message,
    data: { token, user },
  });
};

const register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (email && typeof email === 'string') {
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
  }

  const user = await User.create({ name, email, password });
  return authResponse(user, 'User registered', 201, res);
};

const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(String(password)))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  user.password = undefined; // never return the hash
  return authResponse(user, 'Login successful', 200, res);
};

const getMe = async (req, res) =>
  res.status(200).json({ success: true, message: 'Current user retrieved', data: req.user });

module.exports = { register, login, getMe };
