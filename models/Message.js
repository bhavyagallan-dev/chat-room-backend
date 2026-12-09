const mongoose = require('mongoose');

// MongoDB schema: room, sender, text, sentAt
// Input is already checked by validation/validateMessage.js before it gets here.
const messageSchema = new mongoose.Schema(
  {
    room: { type: String, required: true, default: 'general' },
    sender: { type: String, required: true },
    text: { type: String, required: true },
    sentAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

module.exports = mongoose.model('Message', messageSchema);
