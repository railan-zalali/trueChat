import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import chatEvents from './chatEvents.js';
import presenceEvents from './presenceEvents.js';

const socketHandler = (io) => {
  // Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log('New client connected:', socket.id, socket.user.username);

    // Update user online status
    await User.findByIdAndUpdate(socket.user._id, { isOnline: true });
    
    // Broadcast online status
    io.emit('user_online', { userId: socket.user._id });

    // Initialize event handlers
    chatEvents(io, socket);
    presenceEvents(io, socket);
  });
};

export default socketHandler;
