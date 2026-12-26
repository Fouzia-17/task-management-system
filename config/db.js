const mongoose = require('mongoose');

// Cache the connection promise so serverless invocations (e.g. Vercel) reuse
// an existing connection instead of opening a new one on every request.
const cache = (globalThis.__mongoCache ??= { promise: null });

const connectDB = async () => {
  // readyState 1 = connected. Reuse the live connection.
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined. Add it to your .env file or environment variables.');
  }

  // readyState 0 = disconnected, so start (or retry) the connection.
  if (!cache.promise || mongoose.connection.readyState === 0) {
    cache.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10000 })
      .then((instance) => {
        console.log('MongoDB connected');
        return instance;
      })
      .catch((error) => {
        cache.promise = null; // allow the next request to retry
        throw error;
      });
  }

  return cache.promise;
};

module.exports = connectDB;
