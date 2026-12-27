const routeNotFound = (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
};

// Express knows this is an error handler because it has four parameters
const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => (e.name === 'CastError' ? `Invalid value for ${e.path}` : e.message))
      .join(', ');
    return res.status(400).json({ success: false, message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid value for ${err.path}` });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON body' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Request body is too large' });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    const message = field === 'email' ? 'Email already registered' : `Duplicate value for ${field || 'field'}`;
    return res.status(409).json({ success: false, message });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: 'Server error' });
};

module.exports = { routeNotFound, errorHandler };
