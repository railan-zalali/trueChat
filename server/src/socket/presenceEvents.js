import User from '../models/User.js';
// import redisClient from '../config/redis.js';

const presenceEvents = (io, socket) => {
  // User comes online is handled in connection, but we can emit status here
  
  // When user disconnects
  socket.on('disconnect', async () => {
    if (socket.user) {
      console.log(`User ${socket.user.username} disconnected`);
      
      // Update last seen in DB
      await User.findByIdAndUpdate(socket.user._id, {
        isOnline: false,
        lastSeen: new Date()
      });

      // Remove from Redis (optional, or use expiration)
      // await redisClient.del(`user:${socket.user._id}:online`);

      // Broadcast to all clients that user is offline
      io.emit('user_offline', {
        userId: socket.user._id,
        lastSeen: new Date()
      });
    }
  });
};

export default presenceEvents;
