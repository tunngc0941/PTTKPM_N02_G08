/**
 * Wraps async Express middleware/route handlers to automatically forward exceptions to next()
 */
function asyncErrorWrapper(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  asyncErrorWrapper
};
