import React, { useEffect, useRef } from 'react';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { useSocket } from '../../hooks/useSocket';
import MessageInput from './MessageInput';
import { MoreVertical, Phone, Video, MessageSquare } from 'lucide-react';
import MessageBubble from './MessageBubble';

const ChatWindow = () => {
  const { currentRoom, messages, isLoadingMessages, fetchMessages, typingUsers } = useChatStore();
  const { user } = useAuthStore();
  const { joinRoom, leaveRoom } = useSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingUsersList = typingUsers.filter(u => u !== user?.username);

  useEffect(() => {
    if (currentRoom) {
      joinRoom(currentRoom._id);
      fetchMessages(currentRoom._id);

      return () => {
          leaveRoom(currentRoom._id);
      };
    }
  }, [currentRoom, fetchMessages, joinRoom, leaveRoom]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!currentRoom) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-chat-bg text-text-secondary">
        <div className="w-20 h-20 bg-chat-elevated rounded-full flex items-center justify-center mb-4">
          <MessageSquare size={40} className="text-accent" />
        </div>
        <h2 className="text-xl font-medium text-text-primary mb-2">Select a chat to start messaging</h2>
        <p className="max-w-xs text-center">Choose from your existing conversations or start a new one.</p>
      </div>
    );
  }

  const otherMember = currentRoom.type === 'direct' 
    ? currentRoom.members.find(m => m.user._id !== user?._id)
    : null;
    
  const roomName = currentRoom.type === 'direct' ? otherMember?.user.username : currentRoom.name;
  const roomAvatar = currentRoom.type === 'direct' ? otherMember?.user.avatar : currentRoom.avatar;
  const isOnline = currentRoom.type === 'direct' ? otherMember?.user.isOnline : false;

  return (
    <div className="flex-1 flex flex-col bg-chat-bg h-full">
      {/* Header */}
      <div className="h-16 px-6 border-b border-chat-elevated flex items-center justify-between bg-chat-surface/50 backdrop-blur-md z-10">
        <div className="flex items-center space-x-4">
          <div className="relative">
             <div className="w-10 h-10 rounded-full bg-chat-elevated flex items-center justify-center text-text-secondary overflow-hidden">
                {roomAvatar && roomAvatar.startsWith('http') ? (
                    <img src={roomAvatar} alt={roomName} className="w-full h-full object-cover" />
                ) : (
                    <MessageSquare size={20} />
                )}
             </div>
             {isOnline && (
               <div className="absolute bottom-0 right-0 w-3 h-3 bg-online rounded-full border-2 border-chat-surface" />
             )}
          </div>
          <div>
            <h3 className="font-bold text-text-primary">{roomName}</h3>
            {isOnline && <p className="text-xs text-accent-teal">Online</p>}
            {!isOnline && currentRoom.type === 'group' && <p className="text-xs text-text-secondary">{currentRoom.members.length} members</p>}
          </div>
        </div>

        <div className="flex items-center space-x-4 text-text-secondary">
          <button className="hover:text-text-primary transition-colors"><Phone size={20} /></button>
          <button className="hover:text-text-primary transition-colors"><Video size={20} /></button>
          <button className="hover:text-text-primary transition-colors"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble key={msg._id} message={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      {typingUsersList.length > 0 && (
        <div className="px-6 py-2 text-xs text-text-secondary italic animate-pulse">
            {typingUsersList.length === 1 
                ? `${typingUsersList[0]} is typing...` 
                : `${typingUsersList.length} people are typing...`}
        </div>
      )}

      {/* Input */}
      <MessageInput />
    </div>
  );
};

export default ChatWindow;
