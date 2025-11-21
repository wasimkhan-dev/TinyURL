const mongoose = require('mongoose');

const LinkSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    match: /^[A-Za-z0-9]{6,8}$/
  },
  target_url: {
    type: String,
    required: true,
    trim: true
  },
  total_clicks: {
    type: Number,
    default: 0
  },
  last_clicked_at: {
    type: Date,
    default: null
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  deleted: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('Link', LinkSchema);
