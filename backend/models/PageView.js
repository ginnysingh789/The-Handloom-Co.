const mongoose = require('mongoose');

const SIXTY_DAYS_SECONDS = 60 * 24 * 60 * 60; // 5,184,000s (MongoDB TTL auto-cleanup)

const pageViewSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, trim: true, maxlength: 200 },
    visitorId: { type: String, required: true, trim: true, maxlength: 64 },
    createdAt: { type: Date, default: Date.now, expires: SIXTY_DAYS_SECONDS },
  },
  { versionKey: false }
);

pageViewSchema.index({ createdAt: 1, visitorId: 1 });

module.exports = mongoose.model('PageView', pageViewSchema);
