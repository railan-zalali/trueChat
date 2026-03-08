import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, X } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';
import { useChatStore } from '../../store/chatStore';
import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react';
import api from '../../services/api';

const MessageInput = () => {
  const [content, setContent] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { currentRoom } = useChatStore();
  const { sendMessage, sendTyping } = useSocket();

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [content]);

  const handleTyping = () => {
      if (!currentRoom) return;
      
      if (!isTyping) {
          setIsTyping(true);
          sendTyping(currentRoom._id, true);
      }

      if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
          sendTyping(currentRoom._id, false);
      }, 2000);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setContent(e.target.value);
      handleTyping();
  };

  const handleSend = () => {
    if ((!content.trim()) || !currentRoom) return;
    
    sendMessage(currentRoom._id, content);
    setContent('');
    
    // Stop typing immediately
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setIsTyping(false);
    sendTyping(currentRoom._id, false);
    setShowEmojiPicker(false);

    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const onEmojiClick = (emojiData: EmojiClickData) => {
      setContent((prev) => prev + emojiData.emoji);
      handleTyping();
  };

  const handleFileClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !currentRoom) return;

      const formData = new FormData();
      formData.append('file', file);

      try {
          const response = await api.post('/upload', formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          const { fileUrl, mimeType } = response.data.data; 
          
          // Determine type based on mimeType
          const messageType = mimeType?.startsWith('image/') ? 'image' : 'file';
          
          sendMessage(currentRoom._id, file.name, messageType, fileUrl);
      } catch (error) {
          console.error('File upload failed:', error);
          alert('File upload failed. Please try again.');
      } finally {
          if (fileInputRef.current) fileInputRef.current.value = '';
      }
  };

  return (
    <div className="p-4 border-t border-chat-elevated bg-chat-surface relative">
      {showEmojiPicker && (
          <div className="absolute bottom-20 right-4 z-50 shadow-2xl rounded-xl">
              <div className="bg-chat-surface rounded-t-xl p-2 flex justify-end border-b border-chat-elevated">
                  <button onClick={() => setShowEmojiPicker(false)}>
                      <X size={16} className="text-text-secondary hover:text-text-primary"/>
                  </button>
              </div>
              <EmojiPicker 
                theme={Theme.DARK}
                onEmojiClick={onEmojiClick}
                width={300}
                height={400}
              /> 
          </div>
      )}

      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange}
      />

      <div className="flex items-end space-x-2">
        <button 
            onClick={handleFileClick}
            className="p-2 text-text-secondary hover:text-accent transition-colors rounded-lg hover:bg-chat-elevated"
        >
          <Paperclip size={20} />
        </button>
        
        <div className="flex-1 bg-chat-bg border border-chat-elevated rounded-xl flex items-center px-3 py-2 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-bg-primary transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-[120px] text-sm text-text-primary placeholder:text-text-muted"
          />
          <button 
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className={`ml-2 transition-colors ${showEmojiPicker ? 'text-accent' : 'text-text-secondary hover:text-accent'}`}
          >
            <Smile size={20} />
          </button>
        </div>

        <button 
          onClick={handleSend}
          disabled={!content.trim()}
          className="p-3 bg-accent text-white rounded-xl hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-accent/20 transition-all active:scale-95"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
