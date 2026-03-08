import Message from '../models/Message.js';
import Room from '../models/Room.js';

const chatEvents = (io, socket) => {
  // Join a room
  socket.on('join_room', ({ roomId }) => {
    if (!roomId) return;
    socket.join(roomId);
    console.log(`User ${socket.user.username} joined room: ${roomId}`);
  });

  // Leave a room
  socket.on('leave_room', ({ roomId }) => {
    if (!roomId) return;
    socket.leave(roomId);
    console.log(`User ${socket.user.username} left room: ${roomId}`);
  });

  // Send a message
  socket.on('send_message', async ({ roomId, content, type, fileUrl }) => {
    try {
      if (!roomId || (!content && !fileUrl)) return;

      const newMessage = {
        sender: socket.user._id,
        room: roomId,
        content: content || '',
        type: type || 'text',
        fileUrl: fileUrl || null,
        readBy: [] // Sender has implicitly read it? No, usually readBy is for others.
      };

      // Save to DB
      let message = await Message.create(newMessage);
      
      // Populate sender info
      message = await message.populate('sender', 'username avatar email');
      message = await message.populate('room'); // Optional: populate room info if needed

      // Update Room's lastMessage
      await Room.findByIdAndUpdate(roomId, {
        lastMessage: message._id
      });

      // Broadcast to room
      io.to(roomId).emit('new_message', message);

    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Typing indicators
  socket.on('typing_start', ({ roomId }) => {
    socket.to(roomId).emit('user_typing', {
      userId: socket.user._id,
      username: socket.user.username,
      roomId
    });
  });

  socket.on('typing_stop', ({ roomId }) => {
    socket.to(roomId).emit('user_stop_typing', {
      userId: socket.user._id,
      roomId
    });
  });

  // Mark message as read
  socket.on('mark_read', async ({ roomId, messageId }) => {
    try {
      // Update message in DB
      const message = await Message.findByIdAndUpdate(
        messageId,
        {
          $addToSet: { readBy: { user: socket.user._id, readAt: new Date() } }
        },
        { new: true }
      );
      
      if (message) {
         // Notify sender/room that message was read
         io.to(roomId).emit('message_read', {
            messageId,
            readBy: message.readBy
         });
      }
    } catch (error) {
      console.error('Mark read error:', error);
    }
  });
};

export default chatEvents;
