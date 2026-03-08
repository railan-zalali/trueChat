import React from 'react';
import Sidebar from '../components/chat/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import { useSocket } from '../hooks/useSocket';

const ChatPage = () => {
  // Initialize socket connection
  useSocket();

  return (
    <div className="h-screen flex bg-chat-bg overflow-hidden">
      <Sidebar />
      <ChatWindow />
    </div>
  );
};

export default ChatPage;
