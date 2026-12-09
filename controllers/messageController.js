const store = require('../db');
const { validateNewMessage, validateText } = require('../validation/validateMessage');

// READ (all): GET /api/rooms/:room/messages
// Returns the stored history of a room, oldest first.
async function getRoomMessages(req, res) {
  const { room } = req.params;
  const messages = await store.listByRoom(room);

  res.json({ success: true, room, count: messages.length, data: messages });
}

// CREATE: POST /api/rooms/:room/messages   body: { "sender": "...", "text": "..." }
async function createMessage(req, res) {
  const data = validateNewMessage({ room: req.params.room, sender: req.body.sender, text: req.body.text });
  const message = await store.create(data);

  // Push it live to every socket in that room
  req.app.get('io').to(message.room).emit('newMessage', message);

  res.status(201).json({ success: true, message: 'Message sent', data: message });
}

// READ (one): GET /api/messages/:id
async function getMessageById(req, res) {
  const message = await store.getById(req.params.id);
  if (!message) {
    return res.status(404).json({ success: false, error: 'Message not found' });
  }

  res.json({ success: true, data: message });
}

// UPDATE: PUT /api/messages/:id   body: { "text": "new text" }
async function updateMessage(req, res) {
  const text = validateText(req.body.text);
  const message = await store.updateText(req.params.id, text);
  if (!message) {
    return res.status(404).json({ success: false, error: 'Message not found' });
  }

  req.app.get('io').to(message.room).emit('messageUpdated', message);

  res.json({ success: true, message: 'Message updated', data: message });
}

// DELETE: DELETE /api/messages/:id
async function deleteMessage(req, res) {
  const message = await store.remove(req.params.id);
  if (!message) {
    return res.status(404).json({ success: false, error: 'Message not found' });
  }

  req.app.get('io').to(message.room).emit('messageDeleted', { id: message.id, room: message.room });

  res.json({ success: true, message: 'Message deleted', data: message });
}

module.exports = {
  getRoomMessages,
  createMessage,
  getMessageById,
  updateMessage,
  deleteMessage,
};
