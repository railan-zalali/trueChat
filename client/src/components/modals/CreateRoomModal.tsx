import React, { useState, useEffect } from 'react';
import { X, Search, Check, UserPlus } from 'lucide-react';
import api from '../../services/api';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';

interface User {
    _id: string;
    username: string;
    avatar: string;
    email: string;
}

interface CreateRoomModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CreateRoomModal: React.FC<CreateRoomModalProps> = ({ isOpen, onClose }) => {
    const [roomName, setRoomName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
    const [isGroup, setIsGroup] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const { fetchRooms, setCurrentRoom } = useChatStore();
    const { user: currentUser, addContact } = useAuthStore();

    useEffect(() => {
        const searchUsers = async () => {
            if (searchQuery.trim().length < 2) {
                setSearchResults([]);
                return;
            }

            try {
                const response = await api.get(`/users?search=${searchQuery}`);
                // Filter out selected users from results
                const results = response.data.data.filter((u: User) => 
                    !selectedUsers.find(s => s._id === u._id)
                );
                setSearchResults(results);
            } catch (error) {
                console.error('Search failed:', error);
            }
        };

        const timeoutId = setTimeout(searchUsers, 300);
        return () => clearTimeout(timeoutId);
    }, [searchQuery, selectedUsers]);

    const handleUserSelect = (user: User) => {
        if (isGroup) {
            setSelectedUsers([...selectedUsers, user]);
            setSearchQuery('');
        } else {
            // Direct message: just select one and create immediately
            createRoom([user._id], 'direct');
        }
    };

    const handleUserRemove = (userId: string) => {
        setSelectedUsers(selectedUsers.filter(u => u._id !== userId));
    };

    const createRoom = async (memberIds: string[], type: 'direct' | 'group') => {
        setIsLoading(true);
        try {
            let response;
            if (type === 'direct') {
                response = await api.post('/rooms/direct', { userId: memberIds[0] });
            } else {
                response = await api.post('/rooms', {
                    name: roomName,
                    members: memberIds
                });
            }
            
            await fetchRooms();
            setCurrentRoom(response.data.data);
            onClose();
        } catch (error) {
            console.error('Create room failed:', error);
            alert('Failed to create room');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateGroup = () => {
        if (!roomName.trim() || selectedUsers.length === 0) return;
        createRoom(selectedUsers.map(u => u._id), 'group');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-chat-surface border border-chat-elevated rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-chat-elevated flex justify-between items-center bg-chat-elevated/30">
                    <h2 className="text-lg font-bold text-text-primary">
                        {isGroup ? 'Create Group Chat' : 'New Message'}
                    </h2>
                    <button onClick={onClose} className="text-text-secondary hover:text-text-primary">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 flex-1 overflow-y-auto">
                    {/* Toggle Type */}
                    <div className="flex space-x-2 mb-4 bg-chat-bg p-1 rounded-lg border border-chat-elevated">
                        <button 
                            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${!isGroup ? 'bg-accent text-white shadow-md' : 'text-text-secondary hover:text-text-primary'}`}
                            onClick={() => { setIsGroup(false); setSelectedUsers([]); }}
                        >
                            Direct Message
                        </button>
                        <button 
                            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${isGroup ? 'bg-accent text-white shadow-md' : 'text-text-secondary hover:text-text-primary'}`}
                            onClick={() => { setIsGroup(true); setSelectedUsers([]); }}
                        >
                            Group Chat
                        </button>
                    </div>

                    {isGroup && (
                        <div className="mb-4">
                            <label className="block text-xs font-medium text-text-secondary mb-1">Group Name</label>
                            <input 
                                type="text" 
                                value={roomName}
                                onChange={(e) => setRoomName(e.target.value)}
                                placeholder="Enter group name..."
                                className="w-full bg-chat-bg border border-chat-elevated rounded-xl px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                            />
                        </div>
                    )}

                    {/* Selected Users (Group only) */}
                    {isGroup && selectedUsers.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {selectedUsers.map(user => (
                                <div key={user._id} className="bg-accent/20 border border-accent/30 text-accent text-xs px-2 py-1 rounded-full flex items-center">
                                    <span>{user.username}</span>
                                    <button onClick={() => handleUserRemove(user._id)} className="ml-1 hover:text-white">
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Search */}
                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="w-full bg-chat-bg border border-chat-elevated rounded-xl py-2 pl-9 pr-4 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Results */}
                    <div className="space-y-2">
                        {searchResults.map(user => {
                            const isContact = currentUser?.contacts?.some(c => c._id === user._id);
                            return (
                                <button
                                    key={user._id}
                                    onClick={() => handleUserSelect(user)}
                                    className="w-full flex items-center space-x-3 p-2 hover:bg-chat-elevated rounded-xl transition-colors text-left group"
                                >
                                    <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-white font-bold overflow-hidden">
                                        {user.avatar ? (
                                            <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                                        ) : (
                                            user.username.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-medium text-text-primary">{user.username}</h4>
                                        <p className="text-xs text-text-secondary">{user.email}</p>
                                    </div>
                                    {isGroup ? (
                                        <Check size={16} className="text-text-muted group-hover:text-accent" />
                                    ) : (
                                        <div 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (!isContact) {
                                                    addContact(user._id);
                                                }
                                            }}
                                            className="p-2 hover:bg-chat-bg rounded-full transition-colors z-10"
                                            title={isContact ? "Already a contact" : "Add to contacts"}
                                        >
                                            {isContact ? (
                                                <Check size={16} className="text-accent" />
                                            ) : (
                                                <UserPlus size={16} className="text-text-muted hover:text-accent" />
                                            )}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                        {searchQuery.length >= 2 && searchResults.length === 0 && (
                            <p className="text-center text-text-muted text-sm py-4">No users found</p>
                        )}
                    </div>
                </div>

                {isGroup && (
                    <div className="p-4 border-t border-chat-elevated bg-chat-elevated/10">
                        <button
                            onClick={handleCreateGroup}
                            disabled={!roomName.trim() || selectedUsers.length === 0 || isLoading}
                            className="w-full py-2 bg-accent text-white rounded-xl hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                        >
                            {isLoading ? 'Creating...' : `Create Group (${selectedUsers.length})`}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CreateRoomModal;
