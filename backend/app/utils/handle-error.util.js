const ApiError = require("../api-error");

module.exports = (next, error, message) =>
  next(error instanceof ApiError ? error : new ApiError(500, message));
