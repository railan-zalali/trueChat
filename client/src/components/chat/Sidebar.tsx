import React, { useEffect, useState } from 'react';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { LogOut, Search, Plus, MessageSquare, Users, UserMinus } from 'lucide-react';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import CreateRoomModal from '../modals/CreateRoomModal';
import api from '../../services/api';

const Sidebar = () => {
  const { rooms, fetchRooms, setCurrentRoom, currentRoom } = useChatStore();
  const { user, logout, removeContact } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts'>('chats');

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const filteredRooms = rooms.filter(room => {
     if (room.type === 'direct') {
         const otherMember = room.members.find(m => m.user._id !== user?._id);
         return otherMember?.user.username.toLowerCase().includes(searchTerm.toLowerCase());
     }
     return room.name?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const filteredContacts = user?.contacts?.filter(contact => 
    contact.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleContactClick = async (contactId: string) => {
    // Check if room exists
    const existingRoom = rooms.find(room => 
        room.type === 'direct' && 
        room.members.some(m => m.user._id === contactId)
    );

    if (existingRoom) {
        setCurrentRoom(existingRoom);
        setActiveTab('chats');
    } else {
        try {
            const response = await api.post('/rooms/direct', { userId: contactId });
            await fetchRooms();
            setCurrentRoom(response.data.data);
            setActiveTab('chats');
        } catch (error) {
            console.error('Failed to create room with contact', error);
        }
    }
  };

  return (
    <div className="w-80 h-full border-r border-chat-elevated bg-chat-surface flex flex-col relative">
      {/* Header */}
      <div className="p-4 border-b border-chat-elevated flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-white font-bold">
            {user?.avatar && user.avatar.startsWith('http') ? (
                <img src={user.avatar} alt={user.username} className="w-full h-full rounded-full object-cover" />
            ) : (
                user?.username.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h3 className="font-medium text-text-primary">{user?.username}</h3>
            <p className="text-xs text-accent-teal">Online</p>
          </div>
        </div>
        <button onClick={logout} className="text-text-secondary hover:text-danger transition-colors">
          <LogOut size={20} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-chat-elevated">
          <button 
            className={clsx(
                "flex-1 py-3 text-sm font-medium transition-colors relative",
                activeTab === 'chats' ? "text-accent" : "text-text-secondary hover:text-text-primary"
            )}
            onClick={() => setActiveTab('chats')}
          >
              Chats
              {activeTab === 'chats' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
          </button>
          <button 
            className={clsx(
                "flex-1 py-3 text-sm font-medium transition-colors relative",
                activeTab === 'contacts' ? "text-accent" : "text-text-secondary hover:text-text-primary"
            )}
            onClick={() => setActiveTab('contacts')}
          >
              Contacts
              {activeTab === 'contacts' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
          </button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
          <input
            type="text"
            placeholder={activeTab === 'chats' ? "Search chats..." : "Search contacts..."}
            className="w-full bg-chat-bg border border-chat-elevated rounded-xl py-2 pl-9 pr-4 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Lists */}
      <div className="flex-1 overflow-y-auto px-2">
        {activeTab === 'chats' ? (
            filteredRooms.length > 0 ? (
                filteredRooms.map((room) => {
                    const otherMember = room.members.find(m => m.user._id !== user?._id);
                    const roomName = room.type === 'direct' ? otherMember?.user.username : room.name;
                    const roomAvatar = room.type === 'direct' ? otherMember?.user.avatar : room.avatar;
                    const isOnline = room.type === 'direct' ? otherMember?.user.isOnline : false;

                    return (
                        <button
                        key={room._id}
                        onClick={() => setCurrentRoom(room)}
                        className={clsx(
                            "w-full p-3 flex items-center space-x-3 rounded-xl transition-colors mb-1 text-left",
                            currentRoom?._id === room._id ? "bg-accent/10" : "hover:bg-chat-elevated"
                        )}
                        >
                        <div className="relative">
                            <div className="w-12 h-12 rounded-full bg-chat-elevated flex items-center justify-center text-text-secondary overflow-hidden">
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
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-1">
                            <h4 className={clsx("font-medium truncate", currentRoom?._id === room._id ? "text-accent" : "text-text-primary")}>
                                {roomName}
                            </h4>
                            {room.lastMessage && (
                                <span className="text-[10px] text-text-muted">
                                {format(new Date(room.updatedAt), 'HH:mm')}
                                </span>
                            )}
                            </div>
                            <p className="text-xs text-text-secondary truncate">
                            {room.lastMessage?.content || 'No messages yet'}
                            </p>
                        </div>
                        </button>
                    );
                })
            ) : (
                <div className="text-center text-text-muted text-sm py-8">
                    No chats found
                </div>
            )
        ) : (
            filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                    <div
                        key={contact._id}
                        className="w-full p-3 flex items-center space-x-3 rounded-xl hover:bg-chat-elevated transition-colors mb-1 text-left group relative"
                    >
                        <button 
                            className="flex-1 flex items-center space-x-3 text-left"
                            onClick={() => handleContactClick(contact._id)}
                        >
                            <div className="relative">
                                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-white font-bold overflow-hidden">
                                    {contact.avatar && contact.avatar.startsWith('http') ? (
                                        <img src={contact.avatar} alt={contact.username} className="w-full h-full object-cover" />
                                    ) : (
                                        contact.username.charAt(0).toUpperCase()
                                    )}
                                </div>
                                {contact.isOnline && (
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-online rounded-full border-2 border-chat-surface" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-text-primary truncate">{contact.username}</h4>
                                <p className="text-xs text-text-secondary truncate">{contact.email}</p>
                            </div>
                        </button>
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                removeContact(contact._id);
                            }}
                            className="p-2 text-text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                            title="Remove contact"
                        >
                            <UserMinus size={16} />
                        </button>
                    </div>
                ))
            ) : (
                <div className="text-center text-text-muted text-sm py-8">
                    <p>No contacts yet</p>
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="mt-2 text-accent hover:underline"
                    >
                        Find people
                    </button>
                </div>
            )
        )}
      </div>
      
       {/* Floating Action Button */}
       <div className="absolute bottom-6 right-6 z-10">
           <button 
               onClick={() => setIsCreateModalOpen(true)}
               className="w-12 h-12 bg-accent rounded-full shadow-lg shadow-accent/30 flex items-center justify-center text-white hover:bg-accent/90 transition-transform hover:scale-105 active:scale-95"
           >
               <Plus size={24} />
           </button>
       </div>

       <CreateRoomModal 
           isOpen={isCreateModalOpen} 
           onClose={() => setIsCreateModalOpen(false)} 
       />
    </div>
  );
};

export default Sidebar;
