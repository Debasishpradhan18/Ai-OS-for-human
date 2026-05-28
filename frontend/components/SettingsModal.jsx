"use client";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Palette, BrainCircuit, Bell, Save } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState({
    theme: 'dark',
    emailNotifications: true,
    aiPersonality: 'balanced'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const fetchSettings = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
          const res = await fetch('http://localhost:5000/api/user/settings', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.success && data.settings) {
            setSettings(prev => ({ ...prev, ...data.settings }));
          }
        } catch (e) {
          console.error("Failed to fetch settings", e);
        }
      };
      fetchSettings();
    }
  }, [isOpen]);

  const handleSave = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      await fetch('http://localhost:5000/api/user/settings', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(settings)
      });
      alert('Settings saved successfully!');
      onClose();
    } catch (e) {
      console.error(e);
      alert('Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'aiConfig', label: 'AI Config', icon: BrainCircuit }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[#0f0f11] border border-white/10 rounded-3xl w-full max-w-2xl shadow-2xl flex overflow-hidden h-[500px]"
      >
        {/* Sidebar */}
        <div className="w-1/3 bg-white/5 border-r border-white/5 p-6 flex flex-col gap-2">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-white tracking-tight">Settings</h3>
          </div>
          
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${
                activeTab === tab.id 
                ? 'bg-white/10 text-white font-bold' 
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 font-medium'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="w-2/3 p-8 flex flex-col relative">
          <button onClick={onClose} className="absolute top-6 right-6 text-zinc-500 hover:text-white transition">
            <X className="w-6 h-6" />
          </button>
          
          <div className="flex-1 mt-8">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h4 className="text-lg font-bold text-white border-b border-white/5 pb-2">Profile Information</h4>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Display Name</label>
                  <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/30" defaultValue="Commander" disabled />
                  <p className="text-xs text-zinc-500 mt-2">To change your email or password, please contact support.</p>
                </div>
              </div>
            )}
            
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <h4 className="text-lg font-bold text-white border-b border-white/5 pb-2">App Preferences</h4>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-2 uppercase tracking-wider">Theme</label>
                  <div className="flex gap-4">
                    <button onClick={() => setSettings({...settings, theme: 'dark'})} className={`flex-1 py-3 rounded-xl border ${settings.theme === 'dark' ? 'bg-white/10 border-white/30 text-white' : 'border-white/5 text-zinc-500 hover:border-white/10'}`}>Dark</button>
                    <button onClick={() => setSettings({...settings, theme: 'light'})} className={`flex-1 py-3 rounded-xl border ${settings.theme === 'light' ? 'bg-white/10 border-white/30 text-white' : 'border-white/5 text-zinc-500 hover:border-white/10'}`}>Light</button>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-zinc-400" />
                    <div>
                      <p className="text-sm font-bold text-white">Email Notifications</p>
                      <p className="text-xs text-zinc-500">Receive daily summaries.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSettings({...settings, emailNotifications: !settings.emailNotifications})}
                    className={`w-12 h-6 rounded-full transition-colors relative ${settings.emailNotifications ? 'bg-blue-500' : 'bg-zinc-700'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${settings.emailNotifications ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'aiConfig' && (
              <div className="space-y-6">
                <h4 className="text-lg font-bold text-white border-b border-white/5 pb-2">AI Engine Configuration</h4>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-2 uppercase tracking-wider">AI Personality Mode</label>
                  <select 
                    value={settings.aiPersonality}
                    onChange={(e) => setSettings({...settings, aiPersonality: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/30 appearance-none cursor-pointer"
                  >
                    <option value="strict" className="bg-[#0f0f11]">Strict & Concise</option>
                    <option value="balanced" className="bg-[#0f0f11]">Balanced & Helpful</option>
                    <option value="creative" className="bg-[#0f0f11]">Creative & Brainstorming</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto pt-6 border-t border-white/5 flex justify-end">
            <button 
              onClick={handleSave}
              disabled={loading}
              className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-xl font-bold hover:bg-zinc-200 transition shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            >
              <Save className="w-4 h-4" />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
