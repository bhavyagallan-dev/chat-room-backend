// POST and PUT need a JSON body. Reject anything else with a clear JSON error.
function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(400).json({
      success: false,
      error: 'Request body must be JSON (set header Content-Type: application/json)',
    });
  }
  next();
}

module.exports = requireJson;
