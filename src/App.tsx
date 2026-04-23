/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import { ChatHeader, MessageList } from './components/MainChat';
import MessageComposer from './components/MessageComposer';
import RightPanel from './components/RightPanel';
import ActivityView from './components/ActivityView';
import LoginPage from './components/LoginPage';
import CreateChannelModal from './components/CreateChannelModal';
import InviteModal from './components/InviteModal';
import ProfileEditModal from './components/ProfileEditModal';
import { CHANNELS, DIRECT_MESSAGES } from './constants';
import { Message, User, Channel } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './lib/utils';
import { useAuth } from './context/AuthContext';
import { Menu } from 'lucide-react';
import { db } from './lib/firebase';
import { 
  collection, 
  onSnapshot, 
  setDoc, 
  doc, 
  query, 
  orderBy, 
  getDocs,
  Timestamp,
  updateDoc,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';

// Mock users mapping
const USERS_MAP: Record<string, User> = {
  ...DIRECT_MESSAGES.reduce((acc, dm) => ({ ...acc, [dm.user.id]: dm.user }), {}),
  'u4': { id: 'u4', name: 'Alex Rivera', status: 'online', avatar: 'https://i.pravatar.cc/100?u=40', email: 'alex@getlead.com' },
  'u5': { id: 'u5', name: 'Mina Sato', status: 'away', avatar: 'https://i.pravatar.cc/100?u=50', email: 'mina@getlead.com' }
};

// Initial mock messages
const INITIAL_MESSAGES: Message[] = [
  {
    id: 'm1',
    userId: 'u1',
    destinationId: 'c1',
    content: "Hey everyone! Just uploaded the final specs for the Q4 campaign. Can't wait to see the results! 🚀",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    attachments: [
      { type: 'file', name: 'Q4_Campaign_v2.pdf', size: '2.4 MB' }
    ],
    reactions: [{ emoji: '🔥', count: 5, users: ['me', 'u2'] }],
    threadCount: 2
  },
  {
    id: 'r1',
    parentId: 'm1',
    userId: 'u2',
    destinationId: 'c1',
    content: "Reviewing them now! The asset management slide is particularly clear.",
    timestamp: new Date(Date.now() - 3600000 * 1.9).toISOString(),
  },
  {
    id: 'r2',
    parentId: 'm1',
    userId: 'me',
    destinationId: 'c1',
    content: "Great work @Sarah Chen! I'll ping the marketing team for their feedback too.",
    timestamp: new Date(Date.now() - 3600000 * 1.8).toISOString(),
  },
  {
    id: 'm3',
    userId: 'me',
    destinationId: 'c1',
    content: "I've started on the UI mockups for the landing page. Check out the dark mode preview! I used this primary color variable:\n\n`--brand-indigo: #4F46E5;` \n\nAlso, here is the new auth helper I'm testing:\n\n```typescript\nconst authenticate = (user: User) => {\n  return user.email_verified && user.status === 'online';\n}\n```",
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    attachments: [
      { type: 'image', name: 'landing_preview_dark.png', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop' }
    ]
  },
  // DM messages
  {
    id: 'dm1',
    userId: 'u1',
    destinationId: 'dm1',
    content: "Hey! Do you have a minute to chat about the marketing sync?",
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'dm2',
    userId: 'me',
    destinationId: 'dm1',
    content: "Sure! I'm just finishing up a review. Give me 5 mins?",
    timestamp: new Date(Date.now() - 3600000 * 4.9).toISOString(),
  },
  {
    id: 'dm3',
    userId: 'u2',
    destinationId: 'dm2',
    content: "The new design system docs look amazing. Thanks for the help!",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
  }
];

export default function App() {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState<'channel' | 'dm' | 'activity' | 'later' | 'home'>('channel');
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Sync Channels
  useEffect(() => {
    if (!user) return;
    
    const unsubscribe = onSnapshot(collection(db, 'channels'), async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial channels if database is empty
        for (const channel of CHANNELS) {
          await setDoc(doc(db, 'channels', channel.id), channel);
        }
      } else {
        const channelList = snapshot.docs.map(doc => doc.data() as Channel);
        setChannels(channelList);
        if (!activeId && channelList.length > 0) {
          setActiveId(channelList[0].id);
        }
      }
    });

    return unsubscribe;
  }, [user]);

  // Sync Messages
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'messages'), orderBy('timestamp', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messageList = snapshot.docs.map(doc => doc.data() as Message);
      setMessages(messageList);
    });

    return unsubscribe;
  }, [user]);

  // Dynamically add current user to USERS_MAP
  const augmentedUsersMap = useMemo(() => ({
    ...USERS_MAP,
    ...(user ? { [user.id]: user } : {})
  }), [user]);
  
  const activeChat = useMemo(() => {
    if (activeView === 'channel') {
      return channels.find(c => c.id === activeId) || channels[0];
    } else if (activeView === 'dm') {
      const dm = DIRECT_MESSAGES.find(d => d.id === activeId);
      return dm ? { 
        id: dm.id, 
        name: dm.user.name, 
        unreadCount: dm.unreadCount, 
        memberCount: 2, 
        type: 'private' as const,
        topic: `Direct conversation with ${dm.user.name}` 
      } : null;
    }
    return null;
  }, [activeView, activeId]);

  const filteredMessages = useMemo(() => {
    return messages.filter(m => m.destinationId === activeId);
  }, [messages, activeId]);

  const handleSelect = (view: any, id?: string) => {
    setActiveView(view);
    if (id) setActiveId(id);
    else if (view === 'channel') setActiveId(channels[0].id);
    else if (view === 'dm') setActiveId(DIRECT_MESSAGES[0].id);
  };

  const handleCreateChannel = async (data: any) => {
    if (!user) return;
    const channelId = `c${Date.now()}`;
    const newChannel: any = {
      id: channelId,
      name: data.name,
      type: data.type,
      topic: data.topic || '',
      description: data.description || '',
      memberCount: (data.members?.length || 0) + 1,
    };
    
    await setDoc(doc(db, 'channels', channelId), newChannel);
    setActiveId(channelId);
    setActiveView('channel');
    setIsSidebarOpen(false);
  };

  const handleSendMessage = async (content: string, attachments?: Message['attachments']) => {
    if (!user || !activeId) return;
    const messageId = Math.random().toString(36).substring(7);
    const newMessage: any = {
      id: messageId,
      userId: user.id,
      destinationId: activeId,
      content,
      timestamp: new Date().toISOString(),
    };

    if (attachments) {
      newMessage.attachments = attachments;
    }
    
    await setDoc(doc(db, 'messages', messageId), newMessage);
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    if (!user) return;
    
    const msg = messages.find(m => m.id === messageId);
    if (!msg) return;

    const reactions = msg.reactions || [];
    const existingReactionIndex = reactions.findIndex(r => r.emoji === emoji);
    
    let newReactions = [...reactions];

    if (existingReactionIndex > -1) {
      const reaction = newReactions[existingReactionIndex];
      const userIndex = reaction.users.indexOf(user.id);
      
      if (userIndex > -1) {
        // Remove reaction
        const newUsers = reaction.users.filter(u => u !== user.id);
        if (newUsers.length === 0) {
          newReactions.splice(existingReactionIndex, 1);
        } else {
          newReactions[existingReactionIndex] = {
            ...reaction,
            count: reaction.count - 1,
            users: newUsers
          };
        }
      } else {
        // Add reaction
        newReactions[existingReactionIndex] = {
          ...reaction,
          count: reaction.count + 1,
          users: [...reaction.users, user.id]
        };
      }
    } else {
      newReactions.push({ emoji, count: 1, users: [user.id] });
    }

    await updateDoc(doc(db, 'messages', messageId), {
      reactions: newReactions
    });
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4" />
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Waking up Getlead...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="flex h-screen w-full bg-white text-gray-900 overflow-hidden font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      {/* Sidebar navigation */}
      <Sidebar 
        activeView={activeView}
        activeId={activeId}
        channels={channels}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelect={handleSelect}
        onCreateChannelClick={() => setIsCreateModalOpen(true)}
        onInviteClick={() => setIsInviteModalOpen(true)}
        onProfileClick={() => setIsProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-white relative overflow-hidden h-full">
        {activeView === 'activity' ? (
          <>
            <div className="md:hidden p-4 border-b border-gray-100 bg-white flex items-center gap-2">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 -ml-2 text-gray-500"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="font-bold text-lg">Activity</h1>
            </div>
            <ActivityView />
          </>
        ) : activeChat ? (
          <>
            <ChatHeader 
              channel={activeChat as any} 
              onShowDetails={() => setShowDetails(!showDetails)} 
              onMenuClick={() => setIsSidebarOpen(true)}
            />

            <div className="flex items-center px-4 border-b border-gray-100 bg-gray-50/30 overflow-x-auto no-scrollbar">
              <Tab label="Messages" active />
              <Tab label="Files" />
              <Tab label="Pins" />
              <Tab label="Integrations" />
            </div>

            <MessageList 
              messages={filteredMessages} 
              users={augmentedUsersMap} 
              onReaction={handleReaction}
            />

            <MessageComposer onSend={handleSendMessage} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 font-medium">
             Select a channel or direct message to start chatting
          </div>
        )}
        
        {/* Proactive Assistant Overlay */}
        <div className="absolute top-20 right-8 pointer-events-none z-20">
           <AnimatePresence>
             {!showDetails && activeView !== 'activity' && (
               <motion.div 
                 initial={{ opacity: 0, x: 20, scale: 0.9 }}
                 animate={{ opacity: 1, x: 0, scale: 1 }}
                 exit={{ opacity: 0, x: 20, scale: 0.9 }}
                 className="pointer-events-auto bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl shadow-indigo-100 border border-indigo-100 max-w-[200px]"
               >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                       <span className="text-[10px] font-bold">AI</span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-900 uppercase tracking-wider">Getlead Assistant</span>
                  </div>
                  <p className="text-[11px] text-gray-600 leading-relaxed mb-3">
                    Hi {user.name.split(' ')[0]}! You have 3 pending reviews in #engineering. Want me to summarize them?
                  </p>
                  <button className="w-full py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold hover:bg-indigo-700 transition-all shadow-sm">
                    Yes, please!
                  </button>
               </motion.div>
             )}
           </AnimatePresence>
        </div>
      </main>

      {/* Details Panel Offset */}
      {showDetails && activeChat && (
        <RightPanel 
          channel={activeChat as any} 
          onClose={() => setShowDetails(false)} 
        />
      )}

      {/* Modals */}
      <CreateChannelModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateChannel}
      />

      <InviteModal 
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />

      <ProfileEditModal 
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
}

function Tab({ label, active }: { label: string; active?: boolean }) {
  return (
    <button className={cn(
      "px-4 py-2.5 text-xs font-bold transition-all relative whitespace-nowrap",
      active ? "text-indigo-600" : "text-gray-500 hover:text-gray-900"
    )}>
      {label}
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" 
        />
      )}
    </button>
  );
}

