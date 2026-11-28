const mongoose = require('mongoose');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function assertObjectId(value, label) {
  if (!mongoose.isValidObjectId(value)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
}

function clean(value) {
  return typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { HttpError, assertObjectId, clean, escapeRegex };