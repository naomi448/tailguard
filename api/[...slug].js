// Vercel serverless entry: all /api/* routes land here with the original
// request path preserved, and are served by the same HTTP server that
// runs locally (server.js). Static files are served from /public by Vercel.
module.exports = require('../server');
