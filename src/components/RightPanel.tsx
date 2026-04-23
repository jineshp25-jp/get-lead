import React from 'react';
import { 
  X, 
  Info, 
  Bell, 
  Search, 
  Users, 
  FileText, 
  Link as LinkIcon, 
  Pin,
  Settings,
  ChevronRight,
  Shield
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Channel } from '../types';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

interface RightPanelProps {
  channel: Channel;
  onClose: () => void;
}

export default function RightPanel({ channel, onClose }: RightPanelProps) {
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-300"
      />
      
      <aside className="fixed inset-y-0 right-0 z-50 w-full sm:w-80 border-l border-gray-200 bg-white flex flex-col h-full animate-in slide-in-from-right duration-300 md:static md:w-80">
        <header className="h-14 flex items-center justify-between px-4 border-b border-gray-200">
        <h3 className="font-bold text-gray-900">Details</h3>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-md transition-colors">
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {/* Current User Profile Section (New) */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/30">
          <div className="flex items-center gap-3 mb-4">
             {user?.avatar ? (
                <img src={user.avatar} className="w-12 h-12 rounded-xl shadow-sm border border-white" alt="My Profile" />
             ) : (
                <div className="w-12 h-12 bg-indigo-600 rounded-xl shadow-sm flex items-center justify-center text-white font-bold text-xl">
                  {user?.name?.charAt(0) || '?'}
                </div>
             )}
             <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
                <p className="text-[10px] text-gray-400 truncate">{user?.email}</p>
             </div>
          </div>
          <button 
            onClick={logout}
            className="w-full py-2 bg-white border border-red-100 text-red-500 rounded-xl text-xs font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {/* Channel Info Section */}
        <div className="p-4 border-b border-gray-100 group">
          <div className="relative mb-4 overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 h-24 flex items-center justify-center">
             <div className="text-white/20 absolute -right-4 -bottom-4 rotate-12">
                {channel.type === 'private' ? <Shield className="w-24 h-24" /> : <Users className="w-24 h-24" />}
             </div>
             <p className="text-white font-bold text-2xl drop-shadow-md">#{channel.name}</p>
          </div>
          <div className="flex items-center justify-between mb-4">
             <p className="text-sm font-bold text-gray-900">About</p>
             <button className="text-xs font-bold text-indigo-600 hover:underline">Edit</button>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {channel.topic || "No topic set for this channel."}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="p-2 space-y-1 border-b border-gray-100">
          <ActionItem icon={<Bell className="w-4 h-4" />} label="Notifications" />
          <ActionItem icon={<Search className="w-4 h-4" />} label="Search in Channel" />
          <ActionItem icon={<Pin className="w-4 h-4" />} label="Pinned Messages" count={12} />
          <ActionItem icon={<Settings className="w-4 h-4" />} label="Channel Settings" />
        </div>

        {/* Members Section */}
        <CollapsibleSection 
          icon={<Users className="w-4 h-4" />} 
          label="Members" 
          count={channel.memberCount} 
        >
          <div className="space-y-4 px-2 py-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-2 py-1 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors group">
                <img 
                  src={`https://i.pravatar.cc/100?u=${i + 30}`} 
                  className="w-8 h-8 rounded-lg" 
                  alt="Avatar"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">Member Name {i + 1}</p>
                  <p className="text-[10px] text-gray-500">Online</p>
                </div>
              </div>
            ))}
            <button className="w-full text-xs font-bold text-gray-500 py-2 hover:text-indigo-600 transition-colors border-t border-gray-50">
              See all {channel.memberCount} members
            </button>
          </div>
        </CollapsibleSection>

        {/* Files & Shortcuts */}
        <CollapsibleSection icon={<FileText className="w-4 h-4" />} label="Files" count={42}>
           <div className="p-2 text-center py-8">
              <FileText className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-xs text-gray-400">Collaborative documents and shared files will appear here.</p>
           </div>
        </CollapsibleSection>
        
        <CollapsibleSection icon={<LinkIcon className="w-4 h-4" />} label="Shortcuts" count={2}>
           <div className="space-y-2 px-2 py-2">
              <ShortcutItem label="Product Roadmap" url="nexus.com/roadmap" />
              <ShortcutItem label="Internal Wiki" url="nexus.com/wiki" />
           </div>
        </CollapsibleSection>
      </div>
    </aside>
    </>
  );
}

function ActionItem({ icon, label, count }: { icon: React.ReactNode, label: string, count?: number }) {
  return (
    <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer group transition-colors">
      <div className="flex items-center gap-3 text-gray-600 group-hover:text-indigo-600">
        {icon}
        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{label}</span>
      </div>
      {count && <span className="text-[10px] font-bold text-gray-400">{count}</span>}
    </div>
  );
}

function CollapsibleSection({ icon, label, count, children }: { icon: React.ReactNode, label: string, count?: number, children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);
  
  return (
    <div className="border-b border-gray-100 last:border-0 overflow-hidden">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3 text-gray-900">
          {icon}
          <span className="text-sm font-bold">{label}</span>
          {count && <span className="text-[10px] text-gray-400 ml-1">{count}</span>}
        </div>
        <ChevronRight className={cn("w-4 h-4 text-gray-400 transition-transform duration-200", isOpen && "rotate-90")} />
      </div>
      {isOpen && (
        <div className="bg-white">
          {children}
        </div>
      )}
    </div>
  );
}

function ShortcutItem({ label, url }: { label: string, url: string }) {
  return (
    <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl hover:bg-indigo-50 transition-colors cursor-pointer group">
      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-gray-100 shadow-sm group-hover:border-indigo-200">
        <LinkIcon className="w-4 h-4 text-indigo-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-gray-900 truncate">{label}</p>
        <p className="text-[10px] text-gray-500 truncate">{url}</p>
      </div>
    </div>
  );
}
