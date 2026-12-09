# Chat Room: Real-Time Messaging (Backend)

Exercise 1, Task 11: Build a REST Web Service with MERN.
Goal: practise Socket.IO with stored history. **All output is JSON.**

Stack: Node.js 22+, Express 5, Socket.IO 4, and one of two databases:

- **MongoDB Atlas** with Mongoose 9 (default, the "M" in MERN)
- **Supabase** (Postgres) with supabase-js 2

Pick one with `DB_PROVIDER` in `.env`. The API, events and JSON output are identical for both.

## Requirements covered

| Requirement | How |
|---|---|
| Schema `Message (room, sender, text, sentAt)` | `models/Message.js` (MongoDB), `supabase/schema.sql` (Supabase) |
| `GET /api/rooms/:room/messages` | Returns stored history, oldest first |
| Events `joinRoom`, `sendMessage` | `socket/chatSocket.js` |
| One default room | `general` |
| Messages reach all clients instantly | Saved, then `io.to(room).emit('newMessage', ...)` |
| Empty messages rejected | `validation/validateMessage.js` (REST returns 400, socket emits `messageError`) |
| History survives a refresh | Every message is stored in the database |
| Create, Read, Update, Delete | REST endpoints below |

## Setup

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
# fill in .env (see below)
npm start
```

Server: `http://localhost:5000`

### Option A: MongoDB Atlas (DB_PROVIDER=mongodb)

1. Create a free cluster at cloud.mongodb.com.
2. Database Access: add a database user. Network Access: add your IP.
3. Connect > Drivers: copy the `mongodb+srv://...` string into `MONGO_URI` (add `/chatroom` before the `?`).

### Option B: Supabase (DB_PROVIDER=supabase)

1. Create a project at supabase.com.
2. SQL Editor: run `supabase/schema.sql` once. This creates the `messages` table.
3. Settings > API Keys: copy the **secret** key into `SUPABASE_SECRET_KEY` and the project URL into `SUPABASE_URL`. The secret key is for the server only.

The server checks the connection at startup and stops with a clear error if something is missing.

## REST API (CRUD)

| Method | URL | Body | Purpose |
|---|---|---|---|
| GET | `/` | | API info (shows which database is active) |
| GET | `/api/rooms/general/messages` | | Read room history |
| POST | `/api/rooms/general/messages` | `{ "sender": "Bhavya", "text": "Hi" }` | Create |
| GET | `/api/messages/:id` | | Read one |
| PUT | `/api/messages/:id` | `{ "text": "Edited" }` | Update |
| DELETE | `/api/messages/:id` | | Delete |

POST and PUT need the header `Content-Type: application/json`.

### Sample responses

`POST /api/rooms/general/messages` (201)
```json
{
  "success": true,
  "message": "Message sent",
  "data": {
    "id": "6b18eaafe1de9dd3eff54653",
    "room": "general",
    "sender": "Anuhya",
    "text": "Hi from Postman",
    "sentAt": "2026-12-09T05:44:15.015Z"
  }
}
```

`GET /api/rooms/general/messages` (200)
```json
{
  "success": true,
  "room": "general",
  "count": 1,
  "data": [
    {
      "id": "6b18eaafe1de9dd3eff54653",
      "room": "general",
      "sender": "Anuhya",
      "text": "Hi from Postman",
      "sentAt": "2026-12-09T05:44:15.015Z"
    }
  ]
}
```

Empty message (400)
```json
{ "success": false, "error": "Validation failed", "details": ["Message text cannot be empty"] }
```

Other errors: invalid id (400), message not found (404), malformed JSON (400), body not JSON (400), unknown route (404). All are JSON.

With Supabase the `id` is a UUID (`766f3b5d-cf13-4c22-9600-92bb4a4a7aa1`) instead of a MongoDB ObjectId. Everything else is the same.

## Socket.IO events

| Direction | Event | Payload |
|---|---|---|
| client → server | `joinRoom` | `"general"` |
| client → server | `sendMessage` | `{ "room": "general", "sender": "Bhavya", "text": "Hi" }` |
| server → client | `joinedRoom` | `{ "success": true, "room": "general", "socketId": "..." }` |
| server → room | `newMessage` | the saved message |
| server → room | `messageUpdated` | the updated message |
| server → room | `messageDeleted` | `{ "id": "...", "room": "general" }` |
| server → sender | `messageError` | `{ "success": false, "error": "...", "details": [...] }` |

### Test the real-time part without a frontend

With the server running, open a second terminal:

```bash
npm run test:socket
```

It joins `general`, sends an empty message (rejected) and a valid one (broadcast), and prints every event as JSON. It stays connected for 20 seconds, so you can PUT or DELETE in Postman and watch the live events arrive. Run it in two terminals at once to see a message reach both clients.

## Folder structure

```
server.js                          Express + Socket.IO setup, starts the server
db/index.js                        Picks MongoDB or Supabase from DB_PROVIDER
db/mongoStore.js                   CRUD functions for MongoDB (Mongoose)
db/supabaseStore.js                CRUD functions for Supabase (supabase-js)
models/Message.js                  MongoDB schema
supabase/schema.sql                Supabase table
validation/validateMessage.js      One set of rules for both databases
controllers/messageController.js   CRUD request handlers
routes/messageRoutes.js            URL -> controller mapping
socket/chatSocket.js               joinRoom / sendMessage events
middleware/requireJson.js          POST/PUT must send JSON
middleware/errorHandler.js         404 + all errors as JSON
utils/errors.js                    ValidationError, InvalidIdError
test-client.js                     Socket.IO test client (prints JSON)
```
