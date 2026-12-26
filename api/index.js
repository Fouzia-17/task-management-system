const app = require('../server');
const connectDB = require('../config/db');

// Vercel serverless entry point. Every request is rewritten here by vercel.json,
// so make sure MongoDB is connected before handing the request to Express.
module.exports = async (req, res) => {
  try {
    await connectDB();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    return res.status(500).json({ success: false, message: 'Database connection failed' });
  }

  return app(req, res);
};
