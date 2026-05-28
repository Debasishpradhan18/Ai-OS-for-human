"use client";
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Key, FileText, Map, Settings, Plus, Search, Lock, Trash2, Eye, EyeOff, X, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function VaultPage() {
  const [activeTab, setActiveTab] = useState('notes');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', content: '' });
  const [creating, setCreating] = useState(false);
  const [revealedItems, setRevealedItems] = useState(new Set());

  const tabs = [
    { id: 'notes', label: 'Secure Notes', icon: FileText },
    { id: 'keys', label: 'API Keys', icon: Key },
    { id: 'prompts', label: 'Saved Prompts', icon: Shield },
    { id: 'roadmaps', label: 'Saved Roadmaps', icon: Map },
    { id: 'workflows', label: 'Workflow Templates', icon: Settings },
  ];

  useEffect(() => {
    fetchItems();
  }, [activeTab]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`http://localhost:5000/api/vault?type=${activeTab}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setItems(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch vault items', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.title || !newItem.content) return;
    
    try {
      setCreating(true);
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/vault', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type: activeTab,
          title: newItem.title,
          content: newItem.content
        })
      });
      const data = await res.json();
      if (data.success) {
        setItems([data.data, ...items]);
        setIsModalOpen(false);
        setNewItem({ title: '', content: '' });
      }
    } catch (err) {
      console.error('Failed to create vault item', err);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if(!confirm('Are you sure you want to permanently delete this item?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/vault/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setItems(items.filter(item => item._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete vault item', err);
    }
  };

  const toggleReveal = (id) => {
    setRevealedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center border border-zinc-700">
            <Lock className="w-6 h-6 text-zinc-300" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">Nexus Vault</h1>
            <p className="text-zinc-400">Securely store and manage your credentials and templates</p>
          </div>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="bg-white hover:bg-zinc-200 text-black px-6 py-2.5 rounded-xl font-bold transition flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      <div className="flex gap-6 flex-1 h-[calc(100vh-200px)]">
        {/* Sidebar */}
        <div className="w-64 flex flex-col gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === tab.id 
                  ? 'bg-white/10 text-white border border-white/10 shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-blue-400' : ''}`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 glass-panel rounded-3xl p-8 border border-white/10 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white">
              {tabs.find(t => t.id === activeTab)?.label}
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-[#0a0a0a] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 text-zinc-500 animate-spin" />
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center h-full">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                  <Lock className="w-8 h-8 text-zinc-600" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No items found</h3>
                <p className="text-zinc-500 text-sm max-w-sm mb-6">
                  Your {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} will appear securely encrypted in this vault.
                </p>
                <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm hover:bg-white/10 transition">
                  Create First Item
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {items.map(item => (
                    <motion.div 
                      key={item._id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 hover:bg-white/[0.02] transition group"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-white truncate pr-4">{item.title}</h4>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                          {activeTab === 'keys' && (
                            <button onClick={() => toggleReveal(item._id)} className="text-zinc-500 hover:text-white transition">
                              {revealedItems.has(item._id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          )}
                          <button onClick={() => handleDeleteItem(item._id)} className="text-zinc-500 hover:text-red-400 transition">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="bg-black/50 border border-white/5 rounded-xl p-3">
                        {activeTab === 'keys' && !revealedItems.has(item._id) ? (
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-500 font-mono text-sm tracking-widest">••••••••••••••••••••••••</span>
                          </div>
                        ) : (
                          <p className={`text-sm text-zinc-300 font-mono whitespace-pre-wrap break-all ${activeTab === 'keys' ? '' : 'line-clamp-4'}`}>
                            {item.content}
                          </p>
                        )}
                      </div>
                      <div className="mt-3 text-xs text-zinc-600 font-mono">
                        Added {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0f0f11] border border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-zinc-400" />
                Secure New Item
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Category</label>
                <div className="text-sm text-zinc-300 font-medium bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                  {tabs.find(t => t.id === activeTab)?.label}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Title / Name</label>
                <input 
                  type="text" 
                  required
                  value={newItem.title}
                  onChange={e => setNewItem({...newItem, title: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white/30"
                  placeholder="e.g. OpenAI Production Key"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Secure Content</label>
                <textarea 
                  required
                  value={newItem.content}
                  onChange={e => setNewItem({...newItem, content: e.target.value})}
                  className={`w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white/30 resize-none ${activeTab === 'keys' ? 'h-16 font-mono' : 'h-32'}`}
                  placeholder={activeTab === 'keys' ? "sk-..." : "Enter secure note..."}
                />
              </div>
              <div className="pt-4">
                <button disabled={creating} type="submit" className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-zinc-200 transition shadow-[0_0_20px_rgba(255,255,255,0.1)] flex items-center justify-center gap-2">
                  {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
                  Encrypt & Save
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
