import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { LogIn, Shield, Users, MessageSquare, Mail, Play, CheckCircle2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export default function LoginPage() {
  const { signIn } = useAuth();
  const [inviteEmail, setInviteEmail] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    // Check URL params for invite email
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');
    
    if (email) {
      setInviteEmail(email);
      checkInvite(email);
    }
  }, []);

  const checkInvite = async (email: string) => {
    setIsSearching(true);
    try {
      const q = query(
        collection(db, 'invitations'), 
        where('email', '==', email), 
        where('status', '==', 'pending'),
        limit(1)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        // Not a pending invite found, but we still show the intent
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center p-4 selection:bg-indigo-100">
      <div className="max-w-4xl w-full flex flex-col md:flex-row gap-8 items-center">
        
        {/* Left Side: Branding and Context */}
        <div className="flex-1 text-center md:text-left space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest border border-indigo-100"
          >
            <Play className="w-3 h-3 fill-current" />
            Active Workspace
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-black text-gray-900 leading-[1.1] tracking-tight"
          >
            Your team's <br/>
            <span className="text-indigo-600">new home</span> base.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-gray-500 max-w-md mx-auto md:mx-0 leading-relaxed"
          >
            Getlead Workspace combines real-time chat, file management, and AI-powered sales insights into one beautiful interface.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-4 pt-4 justify-center md:justify-start"
          >
            <FeaturePill icon={<Users className="w-4 h-4" />} label="12+ Active Members" />
            <FeaturePill icon={<MessageSquare className="w-4 h-4" />} label="Premium Support" />
          </motion.div>
        </div>

        {/* Right Side: Auth Card */}
        <div className="w-full max-w-md shrink-0">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 20 }}
            className="bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(79,70,229,0.15)] overflow-hidden border border-white"
          >
            {/* Header Area */}
            <div className="p-8 pb-4">
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 mb-8 mx-auto md:mx-0">
                 <MessageSquare className="w-8 h-8" />
              </div>
              
              <div className="space-y-1 text-center md:text-left">
                {inviteEmail ? (
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1.5 rounded-xl border border-green-100">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Invitation found</span>
                    </div>
                    <h2 className="text-3xl font-black text-gray-900">Welcome to the team!</h2>
                    <p className="text-sm text-gray-500">
                      You've been invited to join the <b>Getlead Premium</b> workspace as <b>{inviteEmail}</b>.
                    </p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-3xl font-black text-gray-900">Sign in</h2>
                    <p className="text-sm text-gray-500">Access your workspace and start collaborating.</p>
                  </>
                )}
              </div>
            </div>

            <div className="p-8 pt-6 space-y-6">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={signIn}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all text-base active:scale-95"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 bg-white rounded-full p-0.5" alt="Google" />
                {inviteEmail ? "Accept & Join with Google" : "Continue with Google"}
              </motion.button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-4 text-gray-400 font-bold tracking-widest">Or enter email</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="relative">
                   <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                   <input 
                     type="email" 
                     placeholder="name@company.com"
                     defaultValue={inviteEmail || ''}
                     className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-gray-300"
                   />
                </div>
                <button className="w-full py-4 border border-gray-100 hover:border-indigo-100 hover:bg-indigo-50/30 text-gray-600 rounded-2xl text-sm font-bold transition-all">
                  Next
                </button>
              </div>

              <p className="text-center text-[11px] text-gray-400 px-4 leading-relaxed">
                By entering your email, you agree to our <span className="text-gray-900 font-bold hover:underline cursor-pointer">Terms of Service</span> and <span className="text-gray-900 font-bold hover:underline cursor-pointer">Privacy Policy</span>.
              </p>
            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}

function FeaturePill({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-2xl shadow-sm border border-gray-50">
      <div className="text-indigo-600">{icon}</div>
      <span className="text-xs font-bold text-gray-600">{label}</span>
    </div>
  );
}
