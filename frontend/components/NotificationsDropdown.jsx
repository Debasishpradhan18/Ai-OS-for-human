"use client";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, MessageSquare, Check, X, Bell } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';

export default function NotificationsDropdown({ isOpen, onClose, userId }) {
  const [historical, setHistorical] = useState([]);
  const { notifications: liveNotifications } = useSocket(userId);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const fetchNotifs = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
          const res = await fetch('http://localhost:5000/api/user/notifications', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const result = await res.json();
          if (result.success) {
            setHistorical(result.data);
          }
        } catch (e) {
          console.error("Failed to fetch notifications", e);
        } finally {
          setLoading(false);
        }
      };
      fetchNotifs();
    }
  }, [isOpen]);

  const markAllRead = async () => {
    const token = localStorage.getItem('token');
    try {
      await fetch('http://localhost:5000/api/user/notifications/read', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      // Optimistically update
      setHistorical(historical.map(n => ({...n, readStatus: true})));
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  // Merge live and historical, removing duplicates by assuming live notifications are very recent
  // For simplicity, we just stack them.
  const allNotifications = [...liveNotifications, ...historical].reduce((acc, current) => {
    const x = acc.find(item => (item.id || item._id) === (current.id || current._id));
    if (!x) {
      return acc.concat([current]);
    } else {
      return acc;
    }
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose}></div>
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="absolute top-20 right-24 w-96 bg-[#0f0f11]/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[500px]"
      >
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            Notifications
            <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full text-xs">{allNotifications.filter(n => !n.readStatus).length}</span>
          </h3>
          <div className="flex gap-2">
             <button onClick={markAllRead} title="Mark all read" className="text-zinc-400 hover:text-white transition p-1">
                <Check className="w-5 h-5" />
             </button>
             <button onClick={onClose} className="text-zinc-400 hover:text-white transition p-1">
                <X className="w-5 h-5" />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <p className="text-center text-zinc-500 p-8 text-sm font-medium">Loading...</p>
          ) : allNotifications.length === 0 ? (
            <div className="text-center p-12">
               <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/5">
                 <Bell className="w-8 h-8 text-zinc-600" />
               </div>
               <p className="text-sm font-medium text-zinc-400">You're all caught up!</p>
            </div>
          ) : (
            allNotifications.map((notif, i) => (
              <div 
                key={(notif.id || notif._id || i)}
                className={`p-4 flex gap-4 rounded-2xl transition mb-1 cursor-pointer ${!notif.readStatus ? 'bg-white/5 hover:bg-white/10' : 'hover:bg-white/5'} border border-transparent`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  {notif.type === 'system' ? <Activity className="w-5 h-5 text-blue-400" /> : <MessageSquare className="w-5 h-5 text-blue-400" />}
                </div>
                <div>
                  <p className={`text-sm leading-relaxed ${!notif.readStatus ? 'text-white font-medium' : 'text-zinc-400'}`}>
                    {notif.message}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1.5 font-mono">
                    {new Date(notif.timestamp || notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="p-3 border-t border-white/5 bg-white/[0.02] text-center">
           <button className="text-xs font-bold text-zinc-400 hover:text-white transition tracking-wide uppercase">View All History</button>
        </div>
      </motion.div>
    </>
  );
}
