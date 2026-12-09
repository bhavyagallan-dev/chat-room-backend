// Any URL that matched no route
function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Central error handler. Express 5 sends errors thrown in async
// controllers here automatically, so controllers need no try/catch.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, error: err.message, details: err.details });
  }

  if (err.name === 'InvalidIdError') {
    return res.status(400).json({ success: false, error: err.message });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: 'Malformed JSON in request body' });
  }

  console.error(err);
  res.status(500).json({ success: false, error: 'Internal server error' });
}

module.exports = { notFound, errorHandler };
