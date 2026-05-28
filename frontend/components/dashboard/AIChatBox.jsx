"use client";
import { useState } from 'react';
import { Send, Zap, Code, TerminalSquare, Bot } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AIChatBox() {
  const [messages, setMessages] = useState([
    { role: 'ai', content: "System initialized. Good morning. I've analyzed your schedule and identified 3 high-impact tasks for today. Would you like me to organize them into your smart board?", isNew: false }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if(!input.trim()) return;
    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', content: userMessage, isNew: true }]);
    setInput('');
    
    // Add temporary loading message
    setMessages(prev => [...prev, { role: 'ai', content: '...', isNew: true, isLoading: true }]);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: userMessage })
      });
      const data = await response.json();
      
      // Remove loading message and add real response
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isLoading);
        return [...filtered, { 
          role: 'ai', 
          content: data.success ? data.data : 'Error: Failed to process request.', 
          isNew: true 
        }];
      });
    } catch (error) {
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isLoading);
        return [...filtered, { role: 'ai', content: 'Failed to connect to Nexus Intelligence.', isNew: true }];
      });
    }
  };

  return (
    <div className="flex flex-col h-full relative z-10">
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <button onClick={() => setInput("Auto-schedule my day")} className="flex items-center gap-2 whitespace-nowrap bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-medium px-4 py-2 rounded-full border border-white/10 transition">
          <Zap className="w-3 h-3" /> Auto-schedule Day
        </button>
        <button onClick={() => setInput("Generate code roadmap")} className="flex items-center gap-2 whitespace-nowrap bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-medium px-4 py-2 rounded-full border border-white/10 transition">
          <Code className="w-3 h-3" /> Generate Code Roadmap
        </button>
        <button onClick={() => setInput("Analyze system logs")} className="flex items-center gap-2 whitespace-nowrap bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-medium px-4 py-2 rounded-full border border-white/10 transition">
          <TerminalSquare className="w-3 h-3" /> Analyze Logs
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2 mb-4 scrollbar-hide">
        {messages.map((msg, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-white text-black rounded-tr-none font-medium' 
                : 'bg-white/[0.02] text-zinc-300 border border-white/10 rounded-tl-none shadow-sm'
            }`}>
              {msg.role === 'ai' && <Bot className="w-5 h-5 mb-2 text-white shadow-[0_0_10px_rgba(255,255,255,0.2)] rounded-full" />}
              <p className="leading-relaxed">{msg.content}</p>
              {msg.action === 'task_created' && (
                <div className="mt-4 bg-[#0a0a0a] border border-white/10 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-400 flex items-center gap-2 uppercase tracking-wide">
                    <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shadow-[0_0_5px_rgba(255,255,255,0.8)]"></div>
                    Action Executed
                  </span>
                  <button onClick={() => window.location.href = '/dashboard/tasks'} className="text-xs text-white font-bold hover:underline">View Board</button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        <div className="h-4"></div>
      </div>

      <div className="relative mt-auto">
        <div className="pt-4 border-t border-white/10 bg-transparent">
          <div className="relative flex items-center">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Give Nexus AI a command..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim()}
              className="absolute right-2 p-2.5 bg-white hover:bg-zinc-200 disabled:bg-white/20 disabled:text-white/50 text-black rounded-xl transition shadow-sm flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
