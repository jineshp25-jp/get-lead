import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Hash, Lock, Users, Info, Search, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { DIRECT_MESSAGES } from '../constants';
import { User } from '../types';

interface CreateChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (channelData: {
    name: string;
    topic: string;
    description: string;
    type: 'public' | 'private';
    members: string[];
  }) => void;
}

export default function CreateChannelModal({ isOpen, onClose, onCreate }: CreateChannelModalProps) {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'public' | 'private'>('public');
  const [searchMember, setSearchMember] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const availableUsers = DIRECT_MESSAGES.map(dm => dm.user);
  const filteredUsers = availableUsers.filter(u => 
    u.name.toLowerCase().includes(searchMember.toLowerCase()) || 
    u.email.toLowerCase().includes(searchMember.toLowerCase())
  );

  const toggleMember = (userId: string) => {
    setSelectedMembers(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    onCreate({
      name: name.toLowerCase().replace(/\s+/g, '-'),
      topic,
      description,
      type,
      members: selectedMembers
    });
    
    // Reset and close
    setName('');
    setTopic('');
    setDescription('');
    setType('public');
    setSelectedMembers([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative z-10 flex flex-col max-h-[90vh]"
          >
            <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Create a channel</h3>
                <p className="text-xs text-gray-500">Channels are where your team communicates.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-900"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {/* Type Selection */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setType('public')}
                  className={cn(
                    "flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all text-center",
                    type === 'public' 
                      ? "border-indigo-600 bg-indigo-50/50" 
                      : "border-gray-100 hover:border-gray-200"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                    type === 'public' ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"
                  )}>
                    <Hash className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Public</p>
                    <p className="text-[10px] text-gray-500">Anyone in Getlead</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setType('private')}
                  className={cn(
                    "flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all text-center",
                    type === 'private' 
                      ? "border-indigo-600 bg-indigo-50/50" 
                      : "border-gray-100 hover:border-gray-200"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                    type === 'private' ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"
                  )}>
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Private</p>
                    <p className="text-[10px] text-gray-500">Only invited members</p>
                  </div>
                </button>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-900 uppercase tracking-wider ml-1">Name</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">#</span>
                  <input 
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. marketing-plan"
                    className="w-full bg-gray-50 border-gray-100 border rounded-2xl py-3 pl-8 pr-4 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-gray-300"
                    required
                  />
                </div>
              </div>

              {/* Topic & Description */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-900 uppercase tracking-wider ml-1">Topic <span className="text-gray-400 font-normal normal-case">(Optional)</span></label>
                  <input 
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="What is this channel about?"
                    className="w-full bg-gray-50 border-gray-100 border rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-gray-300"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-900 uppercase tracking-wider ml-1">Description <span className="text-gray-400 font-normal normal-case">(Optional)</span></label>
                  <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide a detailed description..."
                    className="w-full bg-gray-50 border-gray-100 border rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-gray-300 min-h-[80px]"
                  />
                </div>
              </div>

              {/* Add Members */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <label className="text-xs font-bold text-gray-900 uppercase tracking-wider">Add Members</label>
                  <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-bold">
                    {selectedMembers.length} Selected
                  </span>
                </div>
                
                <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-center justify-between gap-3 group">
                   <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
                         <Info className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                         <p className="text-[10px] font-bold text-indigo-900 uppercase tracking-tight">Invite via link</p>
                         <p className="text-[10px] text-indigo-400 truncate">getlead.com/join/workspace-invite</p>
                      </div>
                   </div>
                   <button 
                     type="button"
                     onClick={() => alert('Invite link copied to clipboard!')}
                     className="text-[10px] font-bold text-indigo-600 hover:indigo-700 whitespace-nowrap bg-white px-3 py-1.5 rounded-xl border border-indigo-200 shadow-sm transition-all active:scale-95"
                   >
                     Copy Link
                   </button>
                </div>
                
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text"
                    value={searchMember}
                    onChange={(e) => setSearchMember(e.target.value)}
                    placeholder="Search by name or email"
                    className="w-full bg-gray-50 border-gray-100 border rounded-xl py-2.5 pl-10 pr-4 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all"
                  />
                </div>

                <div className="space-y-1 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                  {filteredUsers.map(user => (
                    <div 
                      key={user.id}
                      onClick={() => toggleMember(user.id)}
                      className={cn(
                        "flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all",
                        selectedMembers.includes(user.id) ? "bg-indigo-50" : "hover:bg-gray-50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <img src={user.avatar} className="w-8 h-8 rounded-lg" alt={user.name} />
                        <div>
                          <p className="text-xs font-bold text-gray-900">{user.name}</p>
                          <p className="text-[10px] text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <div className={cn(
                        "w-5 h-5 rounded-full border flex items-center justify-center transition-all",
                        selectedMembers.includes(user.id) 
                          ? "bg-indigo-600 border-indigo-600 text-white" 
                          : "border-gray-200"
                      )}>
                        {selectedMembers.includes(user.id) && <Check className="w-3 h-3" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </form>

            <footer className="p-6 border-t border-gray-100 bg-gray-50/50 flex gap-3">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 py-3 bg-white border border-gray-200 text-gray-600 rounded-2xl text-sm font-bold hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit}
                disabled={!name.trim()}
                className={cn(
                  "flex-[2] py-3 rounded-2xl text-sm font-bold transition-all shadow-lg",
                  name.trim() 
                    ? "bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700" 
                    : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                )}
              >
                Create Channel
              </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
