// Small Socket.IO client to prove the real-time part works without a frontend.
// Run the server first, then: npm run test:socket
// Every event received from the server is printed as JSON.
require('dotenv').config({ quiet: true });
const { io } = require('socket.io-client');

const socket = io(`http://localhost:${process.env.PORT}`);
const print = (event, data) => console.log(JSON.stringify({ event, data }, null, 2));

socket.on('connect', () => {
  print('connect', { socketId: socket.id });
  socket.emit('joinRoom', 'general');
});

socket.on('joinedRoom', (data) => {
  print('joinedRoom', data);

  // 1. Empty message -> should be rejected
  socket.emit('sendMessage', { room: 'general', sender: 'TestClient', text: '   ' });

  // 2. Valid message -> should be saved and broadcast
  socket.emit('sendMessage', { room: 'general', sender: 'TestClient', text: 'Hello from the test client' });
});

socket.on('newMessage', (msg) => print('newMessage', msg));
socket.on('messageUpdated', (msg) => print('messageUpdated', msg));
socket.on('messageDeleted', (msg) => print('messageDeleted', msg));
socket.on('messageError', (err) => print('messageError', err));

// Stay connected for 20 seconds so you can also try PUT/DELETE in Postman
// and watch the live events arrive here.
setTimeout(() => {
  socket.disconnect();
  process.exit(0);
}, 20000);
