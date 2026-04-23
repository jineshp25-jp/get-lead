import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Link as LinkIcon, Send, Check, Copy, UserPlus, Shield, Info, MessageCircle, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InviteModal({ isOpen, onClose }: InviteModalProps) {
  const { user } = useAuth();
  const [emails, setEmails] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [step, setStep] = useState<'input' | 'success'>('input');
  const [sentCount, setSentCount] = useState(0);
  
  const inviteLink = "https://getlead.workspace.com/join/gl-premium-2026";

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const text = `Join me on Getlead Workspace! Collaborating on the future of sales: ${inviteLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleManualEmail = () => {
    const emailList = emails.split(',').map(e => e.trim()).filter(e => e).join(',');
    const subject = encodeURIComponent("You're invited to join Getlead Workspace");
    const firstEmail = emails.split(',')[0].trim();
    const personalizedLink = `${inviteLink}?email=${encodeURIComponent(firstEmail)}`;
    const body = encodeURIComponent(`Hi there,\n\nI'd like to invite you to join our workspace on Getlead.\n\nYou can join here: ${personalizedLink}\n\nSee you there!`);
    window.location.href = `mailto:${emailList}?subject=${subject}&body=${body}`;
  };

  const handleSendInvites = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emails.trim() || !user) return;
    
    setIsSending(true);
    const emailList = emails.split(',').map(e => e.trim()).filter(e => e);
    
    try {
      // Record invitations in Firestore
      for (const email of emailList) {
        const inviteId = `inv_${Math.random().toString(36).substring(7)}`;
        await setDoc(doc(db, 'invitations', inviteId), {
          id: inviteId,
          email,
          invitedBy: user.id,
          status: 'pending',
          createdAt: new Date().toISOString()
        });
      }
      
      setSentCount(emailList.length);
      setStep('success');
    } catch (error) {
      console.error("Error sending invitations:", error);
      alert("There was an error processing your invitations. Please try again.");
    } finally {
      setIsSending(false);
    }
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
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-md"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white w-full max-w-md rounded-3xl shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] overflow-hidden relative z-10"
          >
            {step === 'input' ? (
              <>
                <div className="p-8 pb-4">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                      <UserPlus className="w-6 h-6" />
                    </div>
                    <button 
                      onClick={onClose}
                      className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-900"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Invite team members</h2>
                  <p className="text-sm text-gray-500 mb-8 leading-relaxed">
                    Collaborate better together. Invite your team to <span className="font-bold text-indigo-600">Getlead Workspace</span>.
                  </p>

                  <div className="space-y-6">
                    {/* Link Section */}
                    <div className="space-y-3">
                       <label className="text-xs font-bold text-gray-900 uppercase tracking-widest ml-1">Invite via link</label>
                       <div className="flex items-center gap-2 p-2 pl-4 bg-gray-50 border border-gray-100 rounded-2xl group focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                          <LinkIcon className="w-4 h-4 text-gray-400 shrink-0" />
                          <input 
                            readOnly 
                            value={inviteLink}
                            className="flex-1 bg-transparent border-none text-xs text-gray-600 outline-none truncate font-medium"
                          />
                          <button 
                            onClick={handleCopy}
                            className={cn(
                              "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                              isCopied 
                                ? "bg-green-500 text-white" 
                                : "bg-white text-indigo-600 hover:bg-indigo-50 border border-indigo-100 shadow-sm"
                            )}
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            {isCopied ? "Copied" : "Copy"}
                          </button>
                       </div>
                       <button 
                         onClick={handleWhatsAppShare}
                         className="w-full flex items-center justify-center gap-2 mt-2 p-3 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-2xl font-bold text-xs transition-all shadow-sm active:scale-[0.98]"
                       >
                         <MessageCircle className="w-4 h-4" />
                         Share on WhatsApp
                       </button>
                    </div>

                    <div className="relative">
                       <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t border-gray-100"></span>
                       </div>
                       <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-white px-4 text-gray-400 font-bold tracking-tight">Or send via email</span>
                       </div>
                    </div>

                    {/* Email Section */}
                    <form onSubmit={handleSendInvites} className="space-y-4">
                       <div className="space-y-2">
                          <div className="relative">
                            <Mail className="absolute left-4 top-4 w-4 h-4 text-gray-400" />
                            <textarea 
                              value={emails}
                              onChange={(e) => setEmails(e.target.value)}
                              placeholder="Add emails (separated by commas)"
                              className="w-full bg-gray-50 border-gray-100 border rounded-2xl py-3 pl-11 pr-4 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-gray-300 min-h-[100px] resize-none"
                            />
                          </div>
                       </div>
                       <button 
                         disabled={!emails.trim() || isSending}
                         className={cn(
                           "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all",
                           emails.trim() && !isSending
                             ? "bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98]" 
                             : "bg-gray-100 text-gray-400 cursor-not-allowed"
                         )}
                       >
                         {isSending ? (
                           <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                         ) : (
                           <>
                             <Send className="w-4 h-4" />
                             Send Invitations
                           </>
                         )}
                       </button>
                    </form>
                  </div>
                </div>
                
                <div className="p-8 bg-gray-50/50 mt-4 border-t border-gray-100 flex items-center gap-3">
                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-50">
                      <Shield className="w-5 h-5" />
                   </div>
                   <p className="text-[10px] text-gray-500 leading-normal">
                      Security policy: Invitations are valid for <b>3 days</b>. You can manage or revoke access anytime from <b>Workspace Settings</b>.
                   </p>
                </div>
              </>
            ) : (
              <div className="p-12 text-center flex flex-col items-center">
                 <motion.div 
                   initial={{ scale: 0.5, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6"
                 >
                    <Check className="w-10 h-10" />
                 </motion.div>
                 <h2 className="text-2xl font-bold text-gray-900 mb-2">Invitations Logged!</h2>
                 <p className="text-sm text-gray-500 mb-8 max-w-[280px]">
                    We've recorded {sentCount} recipient{sentCount > 1 ? 's' : ''}. 
                    <br/><br/>
                    <span className="text-xs font-bold text-amber-600 bg-amber-50 p-3 rounded-2xl block border border-amber-100 shadow-sm leading-relaxed">
                       ⚠️ High Fidelity Demo Mode:<br/>
                       Background email services are restricted. Please click the button below to send the actual mail via your device's email app.
                    </span>
                 </p>
                 <div className="w-full space-y-3">
                   <button 
                     onClick={handleManualEmail}
                     className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                   >
                     <ExternalLink className="w-4 h-4" />
                     Send via Email App
                   </button>
                   <button 
                     onClick={onClose}
                     className="w-full py-4 bg-gray-100 text-gray-900 rounded-2xl font-bold hover:bg-gray-200 transition-all active:scale-[0.98]"
                   >
                     Got it, thanks!
                   </button>
                 </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
