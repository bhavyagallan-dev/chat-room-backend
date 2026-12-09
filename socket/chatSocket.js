const store = require('../db');
const { validateNewMessage } = require('../validation/validateMessage');

// Real-time part of the app.
// Client -> server events: joinRoom, sendMessage
// Server -> client events: joinedRoom, newMessage, messageError
//   (messageUpdated / messageDeleted are sent from the REST controller)
function registerChatSocket(io) {
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // joinRoom: "general"
    socket.on('joinRoom', (room) => {
      if (typeof room !== 'string' || room.trim() === '') {
        return socket.emit('messageError', { success: false, error: 'Room name is required' });
      }

      socket.join(room.trim());
      socket.emit('joinedRoom', { success: true, room: room.trim(), socketId: socket.id });
    });

    // sendMessage: { room: "general", sender: "Bhavya", text: "Hi" }
    socket.on('sendMessage', async (payload) => {
      try {
        const data = validateNewMessage(payload ?? {});
        const message = await store.create(data);

        // Save first, then broadcast to EVERYONE in the room (sender included)
        io.to(message.room).emit('newMessage', message);
      } catch (err) {
        if (err.name === 'ValidationError') {
          return socket.emit('messageError', { success: false, error: err.message, details: err.details });
        }

        console.error(err);
        socket.emit('messageError', { success: false, error: 'Could not send message' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
}

module.exports = registerChatSocket;
