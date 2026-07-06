const jwt = require('jsonwebtoken');

const socketHandler = (io) => {
  // Authenticate socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      return next(new Error('Authentication error: Token is required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      console.error(`[Socket Auth] Failed: ${error.message}`);
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userRoom = `user_${socket.userId}`;
    console.log(`[Socket.io] User joined room: ${userRoom} (Socket ID: ${socket.id})`);

    // Join user-specific room
    socket.join(userRoom);

    // Clean up on disconnect
    socket.on('disconnect', () => {
      console.log(`[Socket.io] User left room: ${userRoom} (Socket ID: ${socket.id})`);
    });
  });
};

module.exports = socketHandler;
