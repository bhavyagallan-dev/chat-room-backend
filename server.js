require('dotenv').config({ quiet: true });

const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const store = require('./db'); // MongoDB or Supabase, chosen by DB_PROVIDER in .env
const messageRoutes = require('./routes/messageRoutes');
const registerChatSocket = require('./socket/chatSocket');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const { PORT } = process.env;
if (!PORT) {
  throw new Error('PORT must be set in .env (copy .env.example to .env)');
}

// Express handles REST; Socket.IO shares the same HTTP server
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.set('io', io); // controllers can broadcast with req.app.get('io')

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Chat Room API is running',
    database: store.name,
    defaultRoom: 'general',
    endpoints: {
      'GET /api/rooms/:room/messages': 'Read room history',
      'POST /api/rooms/:room/messages': 'Create a message',
      'GET /api/messages/:id': 'Read one message',
      'PUT /api/messages/:id': 'Update message text',
      'DELETE /api/messages/:id': 'Delete a message',
    },
    socketEvents: {
      clientToServer: ['joinRoom', 'sendMessage'],
      serverToClient: ['joinedRoom', 'newMessage', 'messageUpdated', 'messageDeleted', 'messageError'],
    },
  });
});

app.use('/api', messageRoutes);
app.use(notFound);
app.use(errorHandler);

registerChatSocket(io);

// Start listening only after the database is connected
store.connect().then(() => {
  server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT} (database: ${store.name})`));
});
