"use client";
import { motion } from 'framer-motion';
import { Target, Activity, CheckCircle, Clock } from 'lucide-react';
import AnalyticsChart from '../../components/dashboard/AnalyticsChart';
import AIChatBox from '../../components/dashboard/AIChatBox';
import TaskBoard from '../../components/dashboard/TaskBoard';
import NotificationPanel from '../../components/dashboard/NotificationPanel';
import { taskService } from '../../services/taskService';

import { useState, useEffect } from 'react';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    activeGoals: 0,
    completedTasks: 0,
    focusTime: '0h',
    systemScore: 0
  });
  const [analyticsData, setAnalyticsData] = useState(null);
  
  // New State for Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium', deadline: '' });
  const [refreshTasks, setRefreshTasks] = useState(0);
  
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const response = await fetch('http://localhost:5000/api/analytics/productivity', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const result = await response.json();
        if (result.success) {
          setAnalyticsData(result.data);
          setStats({
            activeGoals: result.data.stats.activeGoals || 0,
            completedTasks: result.data.stats.completedTasks || 0,
            focusTime: `${(result.data.stats.completedTasks || 0) * 1.5}h`,
            systemScore: result.data.stats.productivityScore || 0
          });
        }
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    };
    
    fetchAnalytics();

    const handleRefresh = () => {
      fetchAnalytics();
      setRefreshTasks(prev => prev + 1);
    };

    window.addEventListener('refreshDashboard', handleRefresh);
    return () => window.removeEventListener('refreshDashboard', handleRefresh);
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      await taskService.createTask(newTask);
      setIsTaskModalOpen(false);
      setNewTask({ title: '', description: '', priority: 'Medium', deadline: '' });
      setRefreshTasks(prev => prev + 1); // Trigger TaskBoard refresh
      
      // Update stats optimistically
      setStats(prev => ({...prev, activeGoals: prev.activeGoals + 1}));
    } catch (error) {
      console.error("Failed to create task", error);
      alert('Failed to create task');
    }
  };

  const handleGenerateReport = () => {
    setReportData({
      date: new Date().toLocaleDateString(),
      score: stats.systemScore,
      completed: stats.completedTasks,
      active: stats.activeGoals,
      insights: "Productivity is holding steady. Focus time has increased by 12% this week."
    });
    setIsReportModalOpen(true);
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-7xl mx-auto space-y-10 pb-24 px-4"
    >
      <div className="flex items-end justify-between mb-10">
        <div>
          <motion.h1 variants={item} className="text-4xl md:text-5xl font-black text-white tracking-tight">
            Welcome back, <span className="bg-clip-text text-transparent bg-gradient-to-r from-zinc-300 to-zinc-500">Commander</span>
          </motion.h1>
          <motion.p variants={item} className="text-zinc-400 mt-3 text-lg md:text-xl font-light">
            System is operational. You have {stats.activeGoals} active goals.
          </motion.p>
        </div>
        <motion.div variants={item} className="flex gap-4">
          <button onClick={handleGenerateReport} className="px-6 py-3 rounded-xl text-sm font-medium hover:bg-white/5 transition text-zinc-300 border border-white/10 bg-transparent shadow-sm">
            Generate Report
          </button>
          <button 
            onClick={async () => {
              const token = localStorage.getItem('token');
              if(!token) return alert('Please login first!');
              const goal = prompt("Enter a goal for AI Workflow:", "Build a React website");
              if(!goal) return;
              alert(`Starting AI Workflow for: ${goal}`);
              try {
                await fetch('http://localhost:5000/api/automation/start', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify({ goal })
                });
                alert('AI Workflow started successfully!');
              } catch (e) {
                alert('Failed to start AI workflow.');
              }
            }}
            className="bg-white hover:bg-zinc-200 text-black px-6 py-3 rounded-xl text-sm font-medium transition shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]"
          >
            + Start AI Workflow
          </button>
        </motion.div>
      </div>

      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Goals', value: stats.activeGoals.toString(), trend: 'Live Data', icon: Target, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Tasks Completed', value: stats.completedTasks.toString(), trend: 'Live Data', icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Focus Time', value: stats.focusTime, trend: 'Optimal efficiency', icon: Clock, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          { label: 'System Score', value: `${stats.systemScore}%`, trend: 'Based on completion', icon: Activity, color: 'text-pink-400', bg: 'bg-pink-500/10' },
        ].map((metric, i) => (
          <div key={i} className="glass-panel p-8 rounded-[2rem] hover:bg-white/[0.03] transition relative overflow-hidden group border border-white/10">
            <div className="absolute -top-4 -right-4 p-4 opacity-[0.03] group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
              <metric.icon className={`w-32 h-32 ${metric.color}`} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-10 h-10 rounded-xl ${metric.bg} flex items-center justify-center border border-white/5`}>
                  <metric.icon className={`w-5 h-5 ${metric.color}`} />
                </div>
                <h3 className="text-zinc-400 text-sm font-semibold tracking-wide uppercase">{metric.label}</h3>
              </div>
              <p className="text-4xl font-black text-white mt-2 tracking-tight">{metric.value}</p>
              <p className={`text-sm mt-3 flex items-center font-medium ${metric.color}`}>
                {metric.trend}
              </p>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
        <motion.div variants={item} className="lg:col-span-2 space-y-8">
          <div className="glass-panel rounded-[2.5rem] p-8 relative overflow-hidden h-[550px] flex flex-col border border-white/10">
            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>
            <div className="flex items-center justify-between mb-8 relative z-10 border-b border-white/10 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-3.5 h-3.5 rounded-full bg-white animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  Nexus Intelligence
                </h2>
              </div>
              <span className="text-xs bg-white/5 text-zinc-300 px-3 py-1.5 rounded-full border border-white/10 font-medium tracking-wide uppercase">Online</span>
            </div>
            <AIChatBox />
          </div>

          <div className="glass-panel rounded-[2.5rem] p-8 h-[450px] border border-white/10">
             <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white">Productivity Velocity</h2>
              <select className="bg-white/5 border border-white/10 text-zinc-300 text-sm font-medium rounded-xl px-4 py-2 outline-none cursor-pointer hover:bg-white/10 transition">
                <option className="bg-zinc-900">Last 7 Days</option>
                <option className="bg-zinc-900">This Month</option>
              </select>
            </div>
            <AnalyticsChart data={analyticsData} />
          </div>
        </motion.div>

        <motion.div variants={item} className="space-y-8">
          <NotificationPanel userId={typeof window !== 'undefined' ? (localStorage.getItem('token') ? JSON.parse(atob(localStorage.getItem('token').split('.')[1])).id : null) : null} />
          
          <div className="glass-panel rounded-[2.5rem] p-8 min-h-[550px] border border-white/10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white">Smart Task Board</h2>
              <button onClick={() => setIsTaskModalOpen(true)} className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center hover:bg-white/10 transition text-white">
                <span className="font-medium text-lg">+</span>
              </button>
            </div>
            <TaskBoard refreshTrigger={refreshTasks} />
          </div>
        </motion.div>
      </div>

      {/* Add Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0f0f11] border border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl relative"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Create New Task</h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-zinc-500 hover:text-white transition">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Task Title</label>
                <input 
                  type="text" 
                  required
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white/30"
                  placeholder="e.g. Design landing page"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Description</label>
                <textarea 
                  value={newTask.description}
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white/30 h-24 resize-none"
                  placeholder="Task details..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Priority</label>
                  <select 
                    value={newTask.priority}
                    onChange={e => setNewTask({...newTask, priority: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/30 appearance-none"
                  >
                    <option value="Low" className="bg-[#0f0f11]">Low</option>
                    <option value="Medium" className="bg-[#0f0f11]">Medium</option>
                    <option value="High" className="bg-[#0f0f11]">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Deadline</label>
                  <input 
                    type="date"
                    value={newTask.deadline}
                    onChange={e => setNewTask({...newTask, deadline: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/30 [color-scheme:dark]"
                  />
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-zinc-200 transition shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                  Create Task
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Report Modal */}
      {isReportModalOpen && reportData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0f0f11] border border-white/10 rounded-3xl p-8 w-full max-w-lg shadow-2xl relative"
          >
            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
              <h3 className="text-2xl font-bold text-white">System Report</h3>
              <button onClick={() => setIsReportModalOpen(false)} className="text-zinc-500 hover:text-white transition">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                <span className="text-zinc-400 font-medium">Date Generated</span>
                <span className="text-white font-bold">{reportData.date}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl text-center">
                    <p className="text-xs text-emerald-400 font-bold uppercase mb-1">Productivity Score</p>
                    <p className="text-3xl text-white font-black">{reportData.score}%</p>
                 </div>
                 <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl text-center">
                    <p className="text-xs text-blue-400 font-bold uppercase mb-1">Tasks Completed</p>
                    <p className="text-3xl text-white font-black">{reportData.completed}</p>
                 </div>
              </div>
              <div className="bg-white/5 p-5 rounded-xl border border-white/5">
                <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wide">AI Insights</h4>
                <p className="text-zinc-400 leading-relaxed text-sm">{reportData.insights}</p>
              </div>
              <button onClick={() => {window.print()}} className="w-full bg-white hover:bg-zinc-200 text-black px-6 py-3 rounded-xl font-bold transition shadow-sm mt-4">
                Print Report
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
