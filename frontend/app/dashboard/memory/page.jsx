"use client";
import { motion } from 'framer-motion';
import { BrainCircuit, Database, Server, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function MemoryPage() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await fetch('http://localhost:5000/api/memory', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) {
        setMemories(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch memories:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-pink-100 flex items-center justify-center border border-pink-200">
            <BrainCircuit className="w-6 h-6 text-pink-600" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">AI Memory Core</h1>
            <p className="text-zinc-400">Contextual knowledge and system memory blocks</p>
          </div>
        </div>
        <button onClick={fetchMemories} className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-2 border border-white/10">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Sync
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 pb-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
            <Server className="w-8 h-8 mb-4 animate-pulse" />
            <p>Accessing neural databases...</p>
          </div>
        ) : memories.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 border border-white/10 flex flex-col items-center justify-center text-center">
            <Database className="w-16 h-16 text-pink-400/50 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Neural Database Empty</h2>
            <p className="text-zinc-500 max-w-sm">
              The AI memory module stores your preferences and project context. Interact with the AI to start building memory.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {memories.map(memory => (
              <motion.div 
                key={memory._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-6 rounded-2xl border border-white/10 bg-[#0a0a0a] hover:bg-white/[0.02] transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs font-bold text-pink-400 bg-pink-500/10 px-3 py-1 rounded-full uppercase tracking-wide">
                    {memory.memoryType}
                  </span>
                  <span className="text-xs text-zinc-600 font-mono">
                    {new Date(memory.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-zinc-300 text-sm leading-relaxed">{memory.content}</p>
                {memory.metadata && Object.keys(memory.metadata).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <pre className="text-xs text-zinc-500 font-mono bg-black/50 p-2 rounded-lg">
                      {JSON.stringify(memory.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
