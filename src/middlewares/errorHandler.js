const sendResponse  = require('./sendResponse');

function errorHandler(err, req, res, next) {
  console.error(err.stack);

  const statusCode = err.status || 500;
  const message = err.message || 'Internal Server Error';

  sendResponse(res, false,statusCode, message, null);
}

module.exports = { errorHandler };
