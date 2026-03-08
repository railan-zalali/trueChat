import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';

const SOCKET_URL = import.meta.env.PROD ? '/' : 'http://localhost:5000';

// Singleton socket instance
let socket: Socket | null = null;

export const useSocket = () => {
  const { token, user } = useAuthStore();
  // We don't need to destructure actions here if we use getState() inside listeners,
  // but we might want them for dependencies or other logic.
  // For now, using getState() in listeners is safer for the singleton pattern.

  useEffect(() => {
    if (!token || !user) return;

    if (!socket) {
        socket = io(SOCKET_URL, {
            auth: { token },
        });

        socket.on('connect', () => {
            console.log('Socket connected');
        });
    }

    // Attach listeners only if not already attached
    // We use getState() to access store actions directly, avoiding closure staleness
    
    if (!socket.hasListeners('new_message')) {
        socket.on('new_message', (message) => {
            useChatStore.getState().addMessage(message);
        });
    }
    
    if (!socket.hasListeners('user_online')) {
        socket.on('user_online', ({ userId }) => {
            useChatStore.getState().setOnlineStatus(userId, true);
        });
    }

    if (!socket.hasListeners('user_offline')) {
        socket.on('user_offline', ({ userId }) => {
            useChatStore.getState().setOnlineStatus(userId, false);
        });
    }

    if (!socket.hasListeners('typing_start')) {
        socket.on('typing_start', ({ username }) => {
             useChatStore.getState().setTypingUser(username, true);
        });
    }

    if (!socket.hasListeners('typing_stop')) {
        socket.on('typing_stop', ({ username }) => {
             useChatStore.getState().setTypingUser(username, false);
        });
    }

    return () => {
      // Do not disconnect on unmount
    };
  }, [token, user]);

  // Handle logout / token change cleanup
  useEffect(() => {
      if (!token && socket) {
          socket.disconnect();
          socket = null;
      }
  }, [token]);

  const joinRoom = (roomId: string) => {
    if (socket) {
      socket.emit('join_room', { roomId });
    }
  };

  const leaveRoom = (roomId: string) => {
    if (socket) {
      socket.emit('leave_room', { roomId });
    }
  };

  const sendMessage = (roomId: string, content: string, type: string = 'text', fileUrl?: string) => {
    if (socket) {
      socket.emit('send_message', { roomId, content, type, fileUrl });
    }
  };

  const sendTyping = (roomId: string, isTyping: boolean) => {
      if (socket) {
          socket.emit(isTyping ? 'typing_start' : 'typing_stop', { roomId });
      }
  }

  return {
    socket,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping
  };
};
