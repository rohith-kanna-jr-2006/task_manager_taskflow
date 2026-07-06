require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const app = require('./app');
const socketHandler = require('./sockets/socketHandler');

// Uncaught Exception handling
process.on('uncaughtException', (err) => {
  console.error('[System Alert] UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

// Connect to MongoDB
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Store io instance on Express app to access in controllers
app.set('io', io);

// Handle sockets
socketHandler(io);

// Start server
const PORT = process.env.PORT || 5000;
const serverInstance = server.listen(PORT, () => {
  console.log(`[System Info] Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Unhandled Promise Rejection handling
process.on('unhandledRejection', (err) => {
  console.error('[System Alert] UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  serverInstance.close(() => {
    process.exit(1);
  });
});
