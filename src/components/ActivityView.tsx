import React from 'react';
import { 
  Bell, 
  MessageSquare, 
  UserPlus, 
  Hash, 
  Clock,
  ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';

const ACTIVITIES = [
  {
    id: 'a1',
    type: 'mention',
    user: 'Sarah Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=32&h=32&fit=crop&crop=faces',
    content: 'mentioned you in #product-design',
    time: '2m ago',
    detail: '@me check out the new dark mode exploration!'
  },
  {
    id: 'a2',
    type: 'reaction',
    user: 'James Wilson',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=32&h=32&fit=crop&crop=faces',
    content: 'reacted with ✅ to your message',
    time: '15m ago',
  },
  {
    id: 'a3',
    type: 'invite',
    user: 'Acme Corp',
    content: 'You were added to the #hiring channel',
    time: '1h ago',
  },
  {
    id: 'a4',
    type: 'dm',
    user: 'Mina Sato',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=faces',
    content: 'sent you a direct message',
    time: '2h ago',
    detail: 'Are we still on for the design sync?'
  }
];

export default function ActivityView() {
  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden">
      <header className="h-14 flex items-center px-6 border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-gray-900">Activity</h2>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 custom-scrollbar">
        {ACTIVITIES.map((activity, index) => (
          <motion.div 
            key={activity.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group flex items-start gap-4 p-4 rounded-xl border border-transparent hover:border-indigo-100 hover:bg-indigo-50/30 transition-all cursor-pointer"
          >
            {activity.avatar ? (
              <img src={activity.avatar} alt={activity.user} className="w-10 h-10 rounded-lg shadow-sm" />
            ) : (
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                 <Hash className="w-5 h-5" />
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm">
                  <span className="font-bold text-gray-900">{activity.user}</span>
                  <span className="text-gray-600 italic ml-1.5">{activity.content}</span>
                </p>
                <span className="text-[10px] text-gray-400 flex items-center gap-1 font-medium">
                  <Clock className="w-3 h-3" />
                  {activity.time}
                </span>
              </div>
              
              {activity.detail && (
                <div className="mt-2 p-3 bg-white border border-gray-100 rounded-lg text-xs text-gray-700 leading-relaxed shadow-sm">
                  {activity.detail}
                </div>
              )}
              
              <div className="mt-2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1 hover:underline">
                  View Context <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        
        <div className="pt-8 text-center">
           <p className="text-xs text-gray-400">You're all caught up!</p>
        </div>
      </div>
    </div>
  );
}
