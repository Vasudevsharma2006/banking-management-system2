require('dotenv').config();
const { app, loadUsers } = require('./app');
const connectDB = require('./config/database');

const BASE_PORT = Number(process.env.PORT) || 5000;
const MAX_PORT_RETRIES = 10;
let server;

// Load users
// No initial load needed - happens on-demand
console.log('Server startup ready - data loads on first API call');

// Connect to MongoDB (non-blocking)\nconnectDB().catch(() => {\n  // Silently continue in demo mode\n});

function startServer(port, retriesLeft) {
  server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    console.log('Open frontend: frontend/public/index.html');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && retriesLeft > 0) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is in use. Retrying on ${nextPort}...`);
      startServer(nextPort, retriesLeft - 1);
      return;
    }

    console.error('Server failed to start:', err.message);
    process.exit(1);
  });
}

startServer(BASE_PORT, MAX_PORT_RETRIES);

// Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});

module.exports = server;
