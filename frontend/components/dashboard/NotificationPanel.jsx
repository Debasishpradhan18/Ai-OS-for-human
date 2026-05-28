"use client";
import React from 'react';
import { useSocket } from '../../hooks/useSocket';
import { motion } from 'framer-motion';
import { Activity, MessageSquare } from 'lucide-react';

const NotificationPanel = ({ userId }) => {
  const { notifications } = useSocket(userId);

  return (
    <div className="glass-panel p-8 rounded-[2.5rem] h-96 overflow-y-auto border border-white/10 bg-[#0a0a0a]">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Live Activity</h2>
        <span className="bg-white/10 text-white border border-white/5 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
          {notifications.length} New
        </span>
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-zinc-500 text-center mt-12 font-medium">No recent activity.</p>
      ) : (
        <div className="flex flex-col gap-4 h-full overflow-auto pr-2">
          {notifications.map((notif) => (
            <motion.div 
              key={notif.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                {notif.type === 'system' ? <Activity className="w-5 h-5 text-white" /> : <MessageSquare className="w-5 h-5 text-white" />}
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-300 group-hover:text-white transition leading-relaxed">{notif.message}</p>
                <p className="text-xs text-zinc-500 mt-2 font-mono">{new Date(notif.timestamp).toLocaleTimeString()}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
