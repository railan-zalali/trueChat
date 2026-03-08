import { create } from 'zustand';
import api from '../services/api';

export interface Message {
  _id: string;
  sender: {
    _id: string;
    username: string;
    avatar: string;
    email: string;
  };
  content: string;
  type: 'text' | 'image' | 'file';
  fileUrl?: string;
  room: string;
  readBy: { user: string; readAt: string }[];
  createdAt: string;
}

export interface Room {
  _id: string;
  name?: string;
  avatar?: string;
  type: 'direct' | 'group';
  members: {
    user: {
      _id: string;
      username: string;
      avatar: string;
      isOnline: boolean;
      lastSeen: string;
    };
    isAdmin: boolean;
  }[];
  lastMessage?: Message;
  updatedAt: string;
  unreadCount?: number; // Calculated on client side mostly
}

interface ChatState {
  rooms: Room[];
  currentRoom: Room | null;
  messages: Message[];
  isLoadingRooms: boolean;
  isLoadingMessages: boolean;
  typingUsers: string[]; // List of usernames typing in the current room
  
  fetchRooms: () => Promise<void>;
  fetchMessages: (roomId: string) => Promise<void>;
  setCurrentRoom: (room: Room) => void;
  addMessage: (message: Message) => void;
  updateRoomLastMessage: (roomId: string, message: Message) => void;
  setOnlineStatus: (userId: string, isOnline: boolean) => void;
  setTypingUser: (username: string, isTyping: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  rooms: [],
  currentRoom: null,
  messages: [],
  isLoadingRooms: false,
  isLoadingMessages: false,
  typingUsers: [],

  fetchRooms: async () => {
    set({ isLoadingRooms: true });
    try {
      const response = await api.get('/rooms');
      set({ rooms: response.data.data, isLoadingRooms: false });
    } catch (error) {
      set({ isLoadingRooms: false });
    }
  },

  fetchMessages: async (roomId) => {
    set({ isLoadingMessages: true, messages: [] }); // Clear prev messages
    try {
      const response = await api.get(`/rooms/${roomId}/messages`);
      set({ messages: response.data.data, isLoadingMessages: false });
    } catch (error) {
      set({ isLoadingMessages: false });
    }
  },

  setCurrentRoom: (room) => {
    set({ currentRoom: room });
    get().fetchMessages(room._id);
  },

  addMessage: (message) => {
    const { currentRoom, messages } = get();
    if (currentRoom && message.room === currentRoom._id) {
      set({ messages: [...messages, message] });
    }
    get().updateRoomLastMessage(message.room, message);
  },

  updateRoomLastMessage: (roomId, message) => {
    const { rooms } = get();
    const updatedRooms = rooms.map((room) => {
      if (room._id === roomId) {
        return { ...room, lastMessage: message, updatedAt: message.createdAt };
      }
      return room;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    
    set({ rooms: updatedRooms });
  },

  setOnlineStatus: (userId, isOnline) => {
    const { rooms } = get();
    const updatedRooms = rooms.map(room => ({
        ...room,
        members: room.members.map(member => 
            member.user._id === userId 
                ? { ...member, user: { ...member.user, isOnline } } 
                : member
        )
    }));
    set({ rooms: updatedRooms });
  },

  setTypingUser: (username, isTyping) => {
    const { typingUsers } = get();
    if (isTyping) {
      if (!typingUsers.includes(username)) {
        set({ typingUsers: [...typingUsers, username] });
      }
    } else {
      set({ typingUsers: typingUsers.filter((u) => u !== username) });
    }
  }
}));
