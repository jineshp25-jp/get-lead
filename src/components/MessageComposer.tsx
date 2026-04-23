import React, { useState, useRef } from 'react';
import { 
  Plus, 
  Smile, 
  AtSign, 
  Mic, 
  Send, 
  Hash,
  Image as ImageIcon,
  Paperclip,
  Bold,
  Italic,
  List,
  Type,
  Code
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { X, File, Loader2 } from 'lucide-react';
import { Message } from '../types';

export default function MessageComposer({ onSend }: { onSend: (content: string, attachments?: Message['attachments']) => void }) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [attachments, setAttachments] = useState<NonNullable<Message['attachments']>>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (!message.trim() && attachments.length === 0) return;
    onSend(message, attachments.length > 0 ? attachments : undefined);
    setMessage('');
    setAttachments([]);
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    
    // Simulate upload delay
    setTimeout(() => {
      const newAttachments: NonNullable<Message['attachments']> = Array.from(files).map(file => ({
        type: file.type.startsWith('image/') ? 'image' : 'file',
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
      }));
      
      setAttachments([...attachments, ...newAttachments]);
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 1000);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm;codecs=opus' });
        
        // Convert to Base64 Data URL for real-world persistence in Firestore
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          
          setIsUploading(true);
          setTimeout(() => {
            setAttachments(prev => [...prev, {
              type: 'audio',
              name: `voice_memo_${Date.now()}.webm`,
              size: `${(audioBlob.size / 1024).toFixed(1)} KB`,
              url: base64data
            }]);
            setIsUploading(false);
          }, 500);
        };
        
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure you have given permission.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const insertMarkdown = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selection = text.substring(start, end);
    
    const before = text.substring(0, start);
    const after = text.substring(end);
    
    const newValue = `${before}${prefix}${selection || 'text'}${suffix}${after}`;
    setMessage(newValue);
    
    // Reset focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + (selection ? selection.length : 4)
      );
    }, 0);
  };

  return (
    <div className="px-4 pb-6 pt-2 bg-white sticky bottom-0">
      <div className={cn(
        "bg-white border rounded-xl transition-all duration-300 shadow-sm overflow-hidden",
        isFocused ? "border-indigo-400 ring-4 ring-indigo-50 shadow-md" : "border-gray-200"
      )}>
        {/* Formatting Toolbar - only visible when focused or always for high-fidelity feel */}
        <div className="flex items-center gap-1 p-1 border-b border-gray-100 bg-gray-50/50 overflow-x-auto no-scrollbar">
          <ToolbarButton icon={<Bold className="w-4 h-4" />} onClick={() => insertMarkdown('**', '**')} />
          <ToolbarButton icon={<Italic className="w-4 h-4" />} onClick={() => insertMarkdown('_', '_')} />
          <ToolbarButton icon={<List className="w-4 h-4" />} onClick={() => insertMarkdown('\n- ', '')} />
          <ToolbarButton icon={<Code className="w-4 h-4" />} onClick={() => insertMarkdown('```\n', '\n```')} />
          <div className="hidden sm:block w-px h-4 bg-gray-200 mx-1" />
          <div className="hidden sm:flex items-center gap-1">
            <ToolbarButton icon={<Type className="w-4 h-4" />} onClick={() => insertMarkdown('`', '`')} />
            <ToolbarButton icon={<AtSign className="w-4 h-4" />} onClick={() => insertMarkdown('@', '')} />
            <ToolbarButton icon={<Smile className="w-4 h-4" />} onClick={() => insertMarkdown(':', ':')} />
          </div>
        </div>

        <div className="relative">
          {/* Attachment Previews */}
          <AnimatePresence>
            {(attachments.length > 0 || isUploading || isRecording) && (
              <div className="flex flex-wrap gap-2 p-3 bg-gray-50/50 border-b border-gray-100">
                {attachments.map((file, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="relative group w-20 h-20 rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden"
                  >
                    {file.type === 'image' ? (
                      <img src={file.url} className="w-full h-full object-cover" alt="preview" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                        {file.type === 'audio' ? <Mic className="w-4 h-4 text-indigo-600 mb-1" /> : <File className="w-4 h-4 text-gray-400 mb-1" />}
                        <span className="text-[8px] font-bold truncate w-full">{file.name}</span>
                      </div>
                    )}
                    <button 
                      onClick={() => removeAttachment(i)}
                      className="absolute top-1 right-1 p-0.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}
                
                {isUploading && (
                  <div className="w-20 h-20 rounded-lg border border-dashed border-indigo-200 bg-indigo-50/30 flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                  </div>
                )}

                {isRecording && (
                  <motion.div 
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="w-20 h-20 rounded-lg border border-red-200 bg-red-50 flex items-center justify-center"
                  >
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  </motion.div>
                )}
              </div>
            )}
          </AnimatePresence>

          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Message #general"
            className="w-full bg-transparent border-none resize-none p-3 pb-12 focus:ring-0 text-sm placeholder-gray-400 min-h-[100px]"
          />
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            multiple
          />

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={handleFileClick} className="p-2 hover:bg-gray-100 text-gray-400 rounded-lg transition-colors">
                <Plus className="w-4 h-4" />
              </button>
              <button onClick={handleFileClick} className="p-2 hover:bg-gray-100 text-gray-400 rounded-lg transition-colors">
                <ImageIcon className="w-4 h-4" />
              </button>
              <button onClick={handleFileClick} className="p-2 hover:bg-gray-100 text-gray-400 rounded-lg transition-colors">
                <Paperclip className="w-4 h-4" />
              </button>
              <button 
                onClick={toggleRecording} 
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  isRecording ? "bg-red-50 text-red-500" : "hover:bg-gray-100 text-gray-400"
                )}
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>

            <motion.button
              onClick={handleSend}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={(!message.trim() && attachments.length === 0) || isUploading}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all",
                (message.trim() || attachments.length > 0) && !isUploading
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              )}
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
      
      {/* Bottom hint */}
      <div className="mt-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1">
             {[...Array(2)].map((_, i) => (
               <div key={i} className="w-4 h-4 rounded-full border border-white bg-gray-200 overflow-hidden">
                 <img src={`https://i.pravatar.cc/100?u=${i + 20}`} className="w-full h-full object-cover" alt="typing user" />
               </div>
             ))}
          </div>
          <p className="text-[10px] text-gray-400 italic">Sarah and James are typing...</p>
        </div>
        <p className="text-[10px] text-gray-300">
           <b>Return</b> to send • <b>Shift+Return</b> for new line
        </p>
      </div>
    </div>
  );
}

function ToolbarButton({ icon, onClick }: { icon: React.ReactNode, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="p-2 hover:bg-white hover:text-indigo-600 text-gray-400 rounded-md transition-all"
    >
      {icon}
    </button>
  );
}
