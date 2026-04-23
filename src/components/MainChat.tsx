import React from 'react';
import { 
  Hash, 
  Lock, 
  Star, 
  Users, 
  Phone, 
  Video, 
  Info, 
  MoreVertical,
  ChevronDown,
  MessageSquare,
  Plus,
  Image as ImageIcon,
  X,
  Menu,
  Mic,
  Play,
  Pause,
  Volume2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Channel, Message, User } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatHeaderProps {
  channel: Channel;
  onShowDetails: () => void;
  onMenuClick?: () => void;
}

export function ChatHeader({ channel, onShowDetails, onMenuClick }: ChatHeaderProps) {
  const isDM = channel.memberCount === 2 && channel.type === 'private' && (channel as any).topic?.includes('Direct conversation');
  const [isCalling, setIsCalling] = React.useState(false);

  const startCall = () => {
    setIsCalling(true);
    setTimeout(() => setIsCalling(false), 3000);
  };

  return (
    <header className="h-14 flex items-center justify-between px-4 border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10 w-full">
      <div className="flex items-center gap-2 overflow-hidden">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 text-gray-500 hover:text-gray-900 border-none md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1.5 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded-md transition-colors min-w-0">
          {isDM ? (
            <div className="w-5 h-5 bg-green-500 rounded-md flex items-center justify-center text-[10px] text-white font-bold">@</div>
          ) : (
            channel.type === 'private' ? <Lock className="w-4 h-4 text-gray-500" /> : <Hash className="w-4 h-4 text-gray-500" />
          )}
          <h2 className="font-bold text-gray-900 truncate">{channel.name}</h2>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
        <Star className="w-4 h-4 text-gray-300 cursor-pointer hover:text-yellow-400 transition-colors" />
      </div>

      <div className="flex items-center gap-1">
        <div className="flex -space-x-1 hover:bg-gray-100 p-1.5 rounded-md cursor-pointer transition-colors px-2">
          <AvatarStack count={channel.memberCount} />
          <span className="ml-2 text-xs font-semibold text-gray-500">{channel.memberCount}</span>
        </div>
        <div className="h-6 w-px bg-gray-200 mx-2" />
        <HeaderAction icon={<Phone className="w-4 h-4" />} onClick={startCall} />
        <HeaderAction icon={<Video className="w-4 h-4" />} onClick={startCall} />
        <HeaderAction icon={<Info className="w-4 h-4" />} onClick={onShowDetails} />
        <HeaderAction icon={<MoreVertical className="w-4 h-4" />} />
      </div>

      <AnimatePresence>
        {isCalling && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-16 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-2 rounded-full shadow-lg z-50 flex items-center gap-3"
          >
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest whitespace-nowrap">Connecting Call to {channel.name}...</span>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function AvatarStack({ count }: { count: number }) {
  return (
    <div className="flex items-center -space-x-1.5">
      {[...Array(3)].map((_, i) => (
        <img 
          key={i}
          className="w-5 h-5 rounded-md border-2 border-white ring-1 ring-gray-100"
          src={`https://i.pravatar.cc/100?u=${i + 10}`}
          alt="Member"
        />
      ))}
    </div>
  );
}

function HeaderAction({ icon, onClick }: { icon: React.ReactNode, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all active:scale-95"
    >
      {icon}
    </button>
  );
}

interface MessageListProps {
  messages: Message[];
  users: Record<string, User>;
  onReaction?: (messageId: string, emoji: string) => void;
}

export function MessageList({ messages, users, onReaction }: MessageListProps) {
  const [expandedThreads, setExpandedThreads] = React.useState<Record<string, boolean>>({});
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const toggleThread = (messageId: string) => {
    setExpandedThreads(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  // Filter out replies from the main list, we'll render them under parents
  const mainMessages = messages.filter(m => !m.parentId);
  
  const getReplies = (parentId: string) => {
    return messages.filter(m => m.parentId === parentId);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 custom-scrollbar">
      <div className="flex flex-col items-center justify-center p-8 border-b border-gray-100 mb-8 space-y-2">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-2">
           <Hash className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-xl font-bold text-gray-900">This is the very beginning of the #general channel</h3>
        <p className="text-sm text-gray-500 text-center max-w-md">
          This is the primary channel for company-wide announcements and general chatter. 
          Keep it friendly and professional!
        </p>
      </div>

      <AnimatePresence initial={false}>
        {mainMessages.map((message, index) => {
          const replies = getReplies(message.id);
          const hasReplies = replies.length > 0 || !!message.threadCount;
          const isExpanded = expandedThreads[message.id];

          return (
            <div key={message.id} className="space-y-2">
              <MessageItem 
                message={message} 
                users={users} 
                messages={mainMessages} 
                index={index} 
                onReply={() => toggleThread(message.id)}
                onReaction={(emoji) => onReaction?.(message.id, emoji)}
              />
              
              {hasReplies && (
                <div className="ml-12">
                  <button 
                    onClick={() => toggleThread(message.id)}
                    className="flex items-center gap-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded-md transition-colors"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>{isExpanded ? 'Hide' : 'View'} {replies.length || message.threadCount} { (replies.length || message.threadCount) === 1 ? 'reply' : 'replies'}</span>
                    <ChevronDown className={cn("w-3 h-3 transition-transform duration-200", isExpanded && "rotate-180")} />
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 space-y-4 border-l-2 border-gray-100 pl-4 overflow-hidden"
                      >
                        {replies.map((reply, rIndex) => (
                          <MessageItem 
                            key={reply.id} 
                            message={reply} 
                            users={users} 
                            messages={replies} 
                            index={rIndex} 
                            onReaction={(emoji) => onReaction?.(reply.id, emoji)}
                          />
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          );
        })}
      </AnimatePresence>
      <div ref={messagesEndRef} />
    </div>
  );
}

function MessageItem({ message, users, messages, index, onReply, onReaction }: { message: Message, users: Record<string, User>, messages: Message[], index: number, onReply?: () => void, onReaction?: (emoji: string) => void, key?: any }) {
  const user = users[message.userId] || { name: 'Unknown', avatar: '' };
  const prevMessage = messages[index - 1];
  const isGrouped = prevMessage && prevMessage.userId === message.userId && 
                    (new Date(message.timestamp).getTime() - new Date(prevMessage.timestamp).getTime()) < 300000;

  const [showEmojiPicker, setShowEmojiPicker] = React.useState(false);
  const emojis = ['👍', '❤️', '🔥', '😂', '😮', '😢', '🙏', '💯'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group relative flex items-start gap-3 hover:bg-gray-50/50 -mx-4 px-4 py-1 transition-colors",
        isGrouped ? "mt-[-1.25rem]" : "mt-2"
      )}
    >
      {!isGrouped ? (
        user.avatar ? (
          <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-lg mt-1 shadow-sm" />
        ) : (
          <div className="w-9 h-9 bg-indigo-100 rounded-lg mt-1 shadow-sm flex items-center justify-center text-indigo-600 font-bold">
            {user.name.charAt(0)}
          </div>
        )
      ) : (
        <div className="w-9 shrink-0 flex justify-center opacity-0 group-hover:opacity-100">
          <span className="text-[10px] text-gray-400 mt-1.5">{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
        </div>
      )}
      
      <div className="flex-1 min-w-0">
        {!isGrouped && (
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-bold text-gray-900 text-sm hover:underline cursor-pointer">{user.name}</span>
            <span className="text-[10px] text-gray-400 font-medium">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}
        <div className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap break-words">
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
        
        {message.attachments && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.attachments.map((file, i) => (
              <FileAttachment key={i} file={file} />
            ))}
          </div>
        )}

        {message.reactions && message.reactions.length > 0 && (
           <div className="flex flex-wrap gap-1 mt-2">
              {message.reactions.map((r, i) => {
                const hasReacted = r.users.includes('me');
                return (
                  <button 
                    key={i} 
                    onClick={() => onReaction?.(r.emoji)}
                    className={cn(
                      "flex items-center gap-1.5 px-1.5 py-0.5 rounded-full border transition-all active:scale-95",
                      hasReacted 
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700 font-bold" 
                        : "bg-gray-100 border-gray-200 hover:bg-gray-200 text-gray-600"
                    )}
                  >
                     <span className="text-xs">{r.emoji}</span>
                     <span className="text-[10px]">{r.count}</span>
                  </button>
                );
              })}
              <button 
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 px-1.5 py-0.5 rounded-full border border-dashed border-gray-300 transition-colors"
              >
                <Plus className="w-3 h-3 text-gray-400" />
              </button>
           </div>
        )}
      </div>

      {/* Message Actions - Hidden until hover */}
      <div className="absolute right-4 top-0 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-gray-200 rounded-lg shadow-sm flex p-0.5 z-20 transition-all duration-200">
        <div className="relative">
          <button 
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-1.5 hover:bg-gray-100 rounded text-gray-500"
          >
             <div className="flex items-center gap-1 leading-none text-base">👍</div>
          </button>
          
          <AnimatePresence>
            {showEmojiPicker && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                className="absolute bottom-full right-0 mb-2 p-1 bg-white border border-gray-200 rounded-xl shadow-xl z-30 flex gap-0.5"
              >
                {emojis.map(emoji => (
                  <button 
                    key={emoji}
                    onClick={() => {
                      onReaction?.(emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-lg leading-none transition-all hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button 
          onClick={onReply}
          className="p-1.5 hover:bg-gray-100 rounded text-gray-500"
        >
           <MessageSquare className="w-4 h-4" />
        </button>
        <button className="p-1.5 hover:bg-gray-100 rounded text-gray-500">
           <MoreVertical className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

function VoicePlayer({ file }: { file: any }) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  React.useEffect(() => {
    if (file.url && file.url !== '#') {
      const audio = new Audio();
      audio.src = file.url;
      audio.volume = 1.0;
      audioRef.current = audio;
      
      audio.onloadedmetadata = () => {
        setDuration(audio.duration === Infinity ? 0 : audio.duration);
        setError(null);
      };

      audio.ontimeupdate = () => {
        setCurrentTime(audio.currentTime);
        if (audio.duration && audio.duration !== Infinity) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      audio.onended = () => {
        setIsPlaying(false);
        setProgress(0);
        setCurrentTime(0);
      };

      audio.onerror = () => {
        console.error("Audio playback error:", audio.error);
        setError("Playback failed");
        setIsPlaying(false);
      };

      return () => {
        audio.pause();
        audio.src = '';
        audioRef.current = null;
      };
    }
  }, [file.url]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setError(null);
        })
        .catch(err => {
          console.error("Playback start error:", err);
          setError("Click again to play");
          setIsPlaying(false);
        });
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds === Infinity) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-white border border-indigo-100 rounded-3xl w-72 shadow-xl shadow-indigo-50/50">
      <div className="flex items-center gap-4">
        <button 
          onClick={togglePlay}
          disabled={!!error && error === 'Playback failed'}
          className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg active:scale-95",
            isPlaying 
              ? "bg-indigo-600 text-white shadow-indigo-200" 
              : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100",
            error === 'Playback failed' && "opacity-50 cursor-not-allowed bg-red-50 text-red-400 border-red-100"
          )}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-black text-indigo-900 uppercase tracking-widest">
              {error || 'Voice Message'}
            </span>
            <span className="text-[10px] font-mono text-indigo-400">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
          
          <div className="h-6 flex items-end gap-0.5 px-1">
            {[...Array(24)].map((_, i) => {
              const barProgress = (i / 24) * 100;
              const isActive = progress > barProgress;
              const height = (Math.sin(i * 0.5) * 0.5 + 0.5) * 100;
              
              return (
                <motion.div 
                  key={i}
                  animate={{ 
                    height: isPlaying ? `${height}%` : '20%',
                    backgroundColor: isActive ? '#4F46E5' : '#E0E7FF'
                  }}
                  transition={{ 
                    height: { duration: 0.3, repeat: isPlaying ? Infinity : 0, repeatType: 'reverse', delay: i * 0.05 },
                    backgroundColor: { duration: 0.1 }
                  }}
                  className="w-1.5 rounded-full"
                />
              );
            })}
          </div>
        </div>
      </div>
      
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5 text-gray-300" />
          <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
             <motion.div 
               animate={{ width: isPlaying ? '90%' : '50%' }}
               className="h-full bg-indigo-200 rounded-full" 
             />
          </div>
        </div>
        <p className="text-[9px] text-gray-400 font-medium italic">Shared {new Date().toLocaleDateString()}</p>
      </div>
    </div>
  );
}

function FileAttachment({ file }: { file: any, key?: any }) {
  if (file.type === 'image') {
    return (
      <div className="relative group cursor-pointer overflow-hidden rounded-xl border border-gray-200 max-w-sm">
        {file.url ? (
          <img src={file.url} alt={file.name} className="w-full h-auto object-cover max-h-64" />
        ) : (
          <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
             <ImageIcon className="w-8 h-8 text-gray-300" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
      </div>
    );
  }

  if (file.type === 'audio') {
    return <VoicePlayer file={file} />;
  }

  return (
    <div className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer group">
      <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
        <Info className="w-5 h-5 text-indigo-600" />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{file.name}</p>
        <p className="text-xs text-gray-500">{file.size}</p>
      </div>
    </div>
  );
}
