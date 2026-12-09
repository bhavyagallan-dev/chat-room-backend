const express = require('express');
const requireJson = require('../middleware/requireJson');
const {
  getRoomMessages,
  createMessage,
  getMessageById,
  updateMessage,
  deleteMessage,
} = require('../controllers/messageController');

const router = express.Router();

// Room history (Read all) + send a message over REST (Create)
router.get('/rooms/:room/messages', getRoomMessages);
router.post('/rooms/:room/messages', requireJson, createMessage);

// Single message: Read one, Update, Delete
router.get('/messages/:id', getMessageById);
router.put('/messages/:id', requireJson, updateMessage);
router.delete('/messages/:id', deleteMessage);

module.exports = router;
