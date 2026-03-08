import React from 'react';
import { Message } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { format } from 'date-fns';
import { Check, CheckCheck, FileText } from 'lucide-react';
import { clsx } from 'clsx';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const { user } = useAuthStore();
  const isMe = message.sender._id === user?._id;

  return (
    <div className={clsx("flex mb-4", isMe ? "justify-end" : "justify-start")}>
      <div className={clsx(
        "max-w-[70%] rounded-2xl p-3 relative group",
        isMe 
          ? "bg-accent text-white rounded-br-sm" 
          : "bg-chat-elevated text-text-primary rounded-bl-sm"
      )}>
        {!isMe && (
          <p className="text-xs text-text-secondary mb-1 font-medium">{message.sender.username}</p>
        )}
        
        {message.type === 'text' && <p className="text-sm whitespace-pre-wrap">{message.content}</p>}
        
        {message.type === 'image' && (
             <img src={message.fileUrl} alt="attachment" className="rounded-lg max-w-full h-auto cursor-pointer" />
        )}

        {message.type === 'file' && (
            <a href={message.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 bg-black/20 p-2 rounded-lg hover:bg-black/30 transition-colors text-inherit no-underline">
                <FileText size={20} />
                <span className="text-sm font-medium truncate max-w-[150px]">{message.content || 'Attachment'}</span>
            </a>
        )}

        <div className={clsx(
          "flex items-center justify-end mt-1 space-x-1",
          isMe ? "text-white/70" : "text-text-muted"
        )}>
          <span className="text-[10px]">
            {format(new Date(message.createdAt), 'HH:mm')}
          </span>
          {isMe && (
            <span>
              {message.readBy.length > 0 ? <CheckCheck size={12} /> : <Check size={12} />}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
