const { ValidationError } = require('../utils/errors');

const DEFAULT_ROOM = 'general';

// Trims a value if it is a string. Anything else becomes "" so it fails "required".
function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function textErrors(text) {
  const errors = [];
  if (text === '') errors.push('Message text cannot be empty');
  if (text.length > 500) errors.push('Message cannot be more than 500 characters');
  return errors;
}

// Used for CREATE (REST POST and socket sendMessage).
// Returns the cleaned message, or throws ValidationError.
function validateNewMessage({ room, sender, text }) {
  const data = {
    room: room === undefined ? DEFAULT_ROOM : clean(room),
    sender: clean(sender),
    text: clean(text),
  };

  const errors = [];
  if (data.room === '') errors.push('Room is required');
  if (data.sender === '') errors.push('Sender name is required');
  if (data.sender.length > 30) errors.push('Sender name cannot be more than 30 characters');
  errors.push(...textErrors(data.text));

  if (errors.length > 0) throw new ValidationError(errors);
  return data;
}

// Used for UPDATE (only the text can change).
function validateText(text) {
  const cleaned = clean(text);
  const errors = textErrors(cleaned);
  if (errors.length > 0) throw new ValidationError(errors);
  return cleaned;
}

module.exports = { validateNewMessage, validateText, DEFAULT_ROOM };
