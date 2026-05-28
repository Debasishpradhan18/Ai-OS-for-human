"use client";
import { Search, Bell, Sparkles, User, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import SettingsModal from './SettingsModal';
import NotificationsDropdown from './NotificationsDropdown';

export default function Navbar() {
  const router = useRouter();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [userId, setUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        setUserId(decoded.id);
      } catch (e) {
        console.error("Invalid token");
      }
    }
  }, []);

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('token');
      router.push('/login');
    }
  };

  const handleSearch = async (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsProcessing(true);
      const token = localStorage.getItem('token');
      try {
        await fetch('http://localhost:5000/api/ai/generate-roadmap', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ goal: searchQuery })
        });
        setSearchQuery('');
        window.dispatchEvent(new Event('refreshDashboard'));
      } catch (err) {
        alert('Failed to execute command');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <>
      <header className="h-28 flex items-center justify-between px-10 relative z-20 mt-2">
        <div className="flex-1 flex items-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative w-full max-w-2xl group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-500 to-zinc-700 rounded-3xl blur opacity-[0.05] group-hover:opacity-10 transition duration-500"></div>
            <div className="relative rounded-3xl flex items-center px-6 py-4 bg-white/[0.02] border border-white/10 backdrop-blur-md">
              <Sparkles className="w-5 h-5 text-zinc-500 mr-4 group-hover:text-white transition" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                disabled={isProcessing}
                placeholder={isProcessing ? "Processing command..." : "Ask AI to analyze tasks, create a goal, or find files..."}
                className="bg-transparent border-none outline-none text-white w-full placeholder-zinc-600 font-medium text-lg disabled:opacity-50"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-wide bg-white/5 text-zinc-400 px-2.5 py-1.5 rounded-lg border border-white/10">Ctrl + K</span>
              </div>
            </div>
          </motion.div>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-6 ml-6"
        >
          <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-2 text-zinc-400 hover:text-white transition">
            <Bell className="w-6 h-6" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)] border-2 border-black"></span>
          </button>
          <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-zinc-400 hover:text-white transition">
            <Settings className="w-6 h-6" />
          </button>
          <div onClick={handleLogout} title="Logout" className="w-10 h-10 rounded-full bg-gradient-to-tr from-zinc-600 to-zinc-800 p-[1px] cursor-pointer hover:scale-105 transition-transform shadow-sm">
            <div className="w-full h-full bg-[#0a0a0a] rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-zinc-300" />
            </div>
          </div>
        </motion.div>
      </header>

      <AnimatePresence>
        {isSettingsOpen && <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />}
        {isNotificationsOpen && <NotificationsDropdown isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} userId={userId} />}
      </AnimatePresence>
    </>
  );
}
