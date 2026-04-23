import React from 'react';
import { 
  Hash, 
  Lock, 
  ChevronDown, 
  Search, 
  Home, 
  MessageSquare, 
  Bell, 
  Bookmark, 
  MoreHorizontal, 
  Plus,
  Circle,
  UserPlus,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { CHANNELS, DIRECT_MESSAGES, WORKSPACES, CURRENT_USER } from '../constants';
import { Channel, DirectMessage, Workspace } from '../types';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeView: 'channel' | 'dm' | 'activity' | 'later' | 'home';
  activeId?: string;
  channels: Channel[];
  isOpen: boolean;
  onClose: () => void;
  onSelect: (view: any, id?: string) => void;
  onCreateChannelClick?: () => void;
  onInviteClick?: () => void;
  onProfileClick?: () => void;
}

export default function Sidebar({ activeView, activeId, channels, isOpen, onClose, onSelect, onCreateChannelClick, onInviteClick, onProfileClick }: SidebarProps) {
  const { user } = useAuth();

  const handleItemClick = (view: any, id?: string) => {
    onSelect(view, id);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-[#1A1D21] text-[#9A9B9D] flex flex-col h-full border-r border-[#2B2E33] transition-transform duration-300 md:translate-x-0 md:static",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Workspace Switcher */}
        <div className="p-4 flex items-center justify-between hover:bg-[#2B2E33] cursor-pointer transition-colors group">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg">
              {WORKSPACES[0].logo}
            </div>
            <span className="font-bold text-white tracking-tight">{WORKSPACES[0].name}</span>
            <ChevronDown className="w-4 h-4 opacity-50 group-hover:opacity-100" />
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-[#35373B] rounded md:hidden"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

      {/* Search / Jump to */}
      <div className="px-4 mb-4">
        <div className="relative group">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5D5D5E] group-hover:text-white transition-colors" />
          <input 
            type="text" 
            placeholder="Search or jump to..." 
            className="w-full bg-[#2B2E33] border-none rounded-md py-1.5 pl-8 pr-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none placeholder-[#5D5D5E] text-white"
          />
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="px-2 space-y-0.5 mb-6">
        <NavItem 
          icon={<Home className="w-4 h-4" />} 
          label="Home" 
          active={activeView === 'home'} 
          onClick={() => handleItemClick('home')} 
        />
        <NavItem 
          icon={<MessageSquare className="w-4 h-4" />} 
          label="DMs" 
          active={activeView === 'dm'} 
          onClick={() => handleItemClick('dm')} 
        />
        <NavItem 
          icon={<Bell className="w-4 h-4" />} 
          label="Activity" 
          active={activeView === 'activity'} 
          onClick={() => handleItemClick('activity')} 
          badge={3} 
        />
        <NavItem 
          icon={<Bookmark className="w-4 h-4" />} 
          label="Later" 
          active={activeView === 'later'} 
          onClick={() => handleItemClick('later')} 
        />
        <NavItem 
          icon={<UserPlus className="w-4 h-4 text-indigo-400" />} 
          label="Invite People" 
          onClick={onInviteClick} 
        />
        <NavItem icon={<MoreHorizontal className="w-4 h-4" />} label="More" />
      </nav>

      {/* Channels */}
      <div className="px-2 mb-6 flex-1 overflow-y-auto custom-scrollbar">
        <div 
          onClick={onCreateChannelClick}
          className="flex items-center justify-between px-2 py-2 group cursor-pointer hover:bg-[#2B2E33] rounded-md transition-colors"
        >
          <div className="flex items-center gap-1">
            <ChevronDown className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold uppercase tracking-wider">Channels</span>
          </div>
          <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="space-y-0.5">
          {channels.map(channel => (
            <ChannelItem 
              key={channel.id} 
              channel={channel} 
              active={activeView === 'channel' && activeId === channel.id}
              onClick={() => handleItemClick('channel', channel.id)}
            />
          ))}
        </div>

        {/* Direct Messages */}
        <div className="mt-8 flex items-center justify-between px-2 py-2 group cursor-pointer">
          <div className="flex items-center gap-1">
            <ChevronDown className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold uppercase tracking-wider">Direct Messages</span>
          </div>
          <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="space-y-0.5">
          {DIRECT_MESSAGES.map(dm => (
            <DirectMessageItem 
              key={dm.id} 
              dm={dm} 
              active={activeView === 'dm' && activeId === dm.id}
              onClick={() => handleItemClick('dm', dm.id)}
            />
          ))}
        </div>
      </div>

      {/* Current User */}
      <div 
        onClick={onProfileClick}
        className="p-4 border-t border-[#2B2E33] flex items-center gap-3 hover:bg-[#2B2E33] cursor-pointer transition-colors group"
      >
        <div className="relative">
          {user?.avatar && (
            <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-md group-hover:ring-2 group-hover:ring-indigo-500 transition-all" />
          )}
          {!user?.avatar && (
            <div className="w-8 h-8 bg-indigo-600 rounded-md flex items-center justify-center text-white text-xs font-bold">
              {user?.name?.charAt(0) || '?'}
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-[#1A1D21] rounded-full" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{user?.name}</p>
          <p className="text-[10px] text-green-400 font-medium">{user?.status || 'Active'}</p>
        </div>
      </div>
    </aside>
    </>
  );
}

function NavItem({ icon, label, active, badge, onClick }: { icon: React.ReactNode, label: string, active?: boolean, badge?: number, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center justify-between px-3 py-1.5 rounded-md cursor-pointer transition-colors group",
        active ? "bg-indigo-600/10 text-indigo-400 font-medium" : "hover:bg-[#2B2E33] hover:text-white"
      )}>
      <div className="flex items-center gap-3">
        <span className={cn(active ? "text-indigo-400" : "text-[#9A9B9D] group-hover:text-white")}>{icon}</span>
        <span className="text-sm">{label}</span>
      </div>
      {badge && (
        <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-[#1A1D21]">
          {badge}
        </span>
      )}
    </div>
  );
}

function ChannelItem({ channel, active, onClick }: { channel: Channel, active?: boolean, onClick: () => void, key?: any }) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center justify-between px-3 py-1 rounded-md cursor-pointer transition-colors group",
        active ? "bg-indigo-600/20 text-white font-medium" : "hover:bg-[#2B2E33] hover:text-white"
      )}
    >
      <div className="flex items-center gap-3">
        {channel.type === 'private' ? (
          <Lock className={cn("w-3.5 h-3.5", active ? "text-white" : "text-[#9A9B9D]")} />
        ) : (
          <Hash className={cn("w-3.5 h-3.5", active ? "text-white" : "text-[#9A9B9D]")} />
        )}
        <span className={cn("text-sm", channel.unreadCount ? "font-bold text-white" : "")}>{channel.name}</span>
      </div>
      {channel.hasMention && (
        <span className="bg-red-500 w-2 h-2 rounded-full" />
      )}
    </div>
  );
}

function DirectMessageItem({ dm, active, onClick }: { dm: DirectMessage, active?: boolean, onClick?: () => void, key?: any }) {
  const statusColors = {
    online: 'bg-green-500',
    away: 'bg-yellow-500',
    busy: 'bg-red-500',
    offline: 'bg-gray-500'
  };

  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center justify-between px-3 py-1 rounded-md cursor-pointer group transition-colors",
        active ? "bg-indigo-600/20 text-white font-medium" : "hover:bg-[#2B2E33] hover:text-[#9A9B9D]"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          {dm.user.avatar ? (
            <img src={dm.user.avatar} alt={dm.user.name} className="w-5 h-5 rounded" />
          ) : (
            <div className="w-5 h-5 bg-gray-600 rounded flex items-center justify-center text-[10px] text-white">
              {dm.user.name.charAt(0)}
            </div>
          )}
          <div className={cn("absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ring-[1px] ring-[#1A1D21]", statusColors[dm.user.status])} />
        </div>
        <span className={cn("text-sm truncate", dm.unreadCount ? "font-bold text-white" : "", active ? "text-white" : "text-[#9A9B9D]")}>{dm.user.name}</span>
      </div>
      {dm.unreadCount && (
        <span className="bg-indigo-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
          {dm.unreadCount}
        </span>
      )}
    </div>
  );
}
