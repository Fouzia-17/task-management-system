const mongoose = require('mongoose');

// Stops badly formed IDs before they reach the database
const validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid task ID' });
  }
  next();
};

module.exports = validateId;
