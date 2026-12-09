// Our own error types. Both databases throw these, so the error handler
// treats MongoDB and Supabase exactly the same way.

class ValidationError extends Error {
  constructor(details) {
    super('Validation failed');
    this.name = 'ValidationError';
    this.details = details; // e.g. ["Message text cannot be empty"]
  }
}

class InvalidIdError extends Error {
  constructor(id) {
    super(`Invalid message id: ${id}`);
    this.name = 'InvalidIdError';
  }
}

module.exports = { ValidationError, InvalidIdError };
