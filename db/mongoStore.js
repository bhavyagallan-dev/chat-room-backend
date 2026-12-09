const mongoose = require('mongoose');
const Message = require('../models/Message');
const { InvalidIdError } = require('../utils/errors');

// Converts a MongoDB document into the JSON shape the API always returns
function toJSON(doc) {
  return {
    id: doc._id.toString(),
    room: doc.room,
    sender: doc.sender,
    text: doc.text,
    sentAt: doc.sentAt,
  };
}

function checkId(id) {
  if (!mongoose.isValidObjectId(id)) throw new InvalidIdError(id);
}

async function connect() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

async function listByRoom(room) {
  const docs = await Message.find({ room }).sort({ sentAt: 1 });
  return docs.map(toJSON);
}

async function create({ room, sender, text }) {
  const doc = await Message.create({ room, sender, text });
  return toJSON(doc);
}

async function getById(id) {
  checkId(id);
  const doc = await Message.findById(id);
  return doc ? toJSON(doc) : null;
}

async function updateText(id, text) {
  checkId(id);
  const doc = await Message.findByIdAndUpdate(id, { text }, { returnDocument: 'after' });
  return doc ? toJSON(doc) : null;
}

async function remove(id) {
  checkId(id);
  const doc = await Message.findByIdAndDelete(id);
  return doc ? toJSON(doc) : null;
}

module.exports = { name: 'mongodb', connect, listByRoom, create, getById, updateText, remove };
