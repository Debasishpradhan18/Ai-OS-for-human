"use client";
import { motion } from 'framer-motion';
import { Target, ArrowRight, Loader2, Sparkles, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../services/api';
import { authService } from '../../../services/authService';
import { LogIn } from 'lucide-react';

export default function GoalsPage() {
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  const handleTestLogin = async () => {
    const credentials = { name: 'Test User', email: 'test@nexus.os', password: 'password123' };
    try {
      await authService.register(credentials);
      setIsLoggedIn(true);
    } catch (err) {
      try {
        await authService.login(credentials);
        setIsLoggedIn(true);
      } catch (error) {
        alert("Login failed! Please make sure your backend is running.");
      }
    }
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!goal.trim()) return;

    try {
      setLoading(true);
      // Calls the backend to break down the goal using AI and save tasks
      await api.post('/ai/generate-roadmap', { goal });
      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard/tasks');
      }, 2000);
    } catch (error) {
      console.error('Failed to create goal:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
      
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        setIsLoggedIn(false);
        alert('Your session has expired or is invalid. Please log in again.');
      } else {
        alert('Failed to process goal. Error: ' + errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center border border-purple-200">
          <Target className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Active Goals</h1>
          <p className="text-gray-500">Manage and track your high-level objectives</p>
        </div>
      </div>
      
      <div className="flex-1 glass-panel rounded-3xl p-8 flex flex-col items-center justify-center text-center bg-white">
        {!isLoggedIn ? (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <LogIn className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Authentication Required</h3>
            <p className="text-gray-500 text-sm mb-6">You must be logged in to use the AI Planner.</p>
            <button onClick={handleTestLogin} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition shadow-[0_0_15px_rgba(59,130,246,0.4)]">
              Quick Test Login
            </button>
          </motion.div>
        ) : success ? (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <CheckCircle className="w-20 h-20 text-green-500 mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Roadmap Generated!</h2>
            <p className="text-gray-500 max-w-md mb-6">Your goal has been broken down into actionable tasks by the AI Planner Agent.</p>
            <p className="text-purple-600 font-medium animate-pulse">Redirecting to your Task Board...</p>
          </motion.div>
        ) : (
          <>
            <Target className="w-16 h-16 text-purple-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Goal Breakdown Engine</h2>
            <p className="text-gray-500 max-w-md mb-8">Enter your main objective. Our AI Planner will automatically analyze it and create a structured step-by-step task roadmap.</p>
            
            <form onSubmit={handleCreateGoal} className="w-full max-w-lg relative">
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Build a SaaS platform for fitness tracking"
                disabled={loading}
                className="w-full bg-gray-50 border border-purple-200 rounded-2xl py-4 px-6 pr-32 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition shadow-sm"
              />
              <button 
                type="submit"
                disabled={loading || !goal.trim()}
                className="absolute right-2 top-2 bottom-2 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 disabled:opacity-50 text-white px-6 rounded-xl font-medium transition flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Analyzing
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Generate
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
