"use client";
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Calendar, LogIn, Lock, Clock, X } from 'lucide-react';
import { taskService } from '../../services/taskService';
import { authService } from '../../services/authService';

export default function TaskBoard({ refreshTrigger }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium', deadline: '' });

  // 1. Check if user is logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      fetchTasks();
    } else {
      setLoading(false);
    }
  }, []);

  // Handle external refresh trigger
  useEffect(() => {
    if (isLoggedIn && refreshTrigger) {
      fetchTasks();
    }
  }, [refreshTrigger, isLoggedIn]);

  // 2. Fetch Tasks from Backend
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (error) {
      console.error("Failed to fetch tasks", error);
    } finally {
      setLoading(false);
    }
  };

  // 3. Quick Test Login Button
  const handleTestLogin = async () => {
    const credentials = { name: 'Test User', email: 'test@nexus.os', password: 'password123' };
    try {
      await authService.register(credentials);
      setIsLoggedIn(true);
      fetchTasks();
    } catch (err) {
      try {
        await authService.login(credentials);
        setIsLoggedIn(true);
        fetchTasks();
      } catch (error) {
        alert("Login failed! Please make sure your backend is running.");
      }
    }
  };

  // Cycle task status
  const handleStatusChange = async (task) => {
    const statusCycle = {
      'Todo': 'In Progress',
      'In Progress': 'Completed',
      'Completed': 'Todo'
    };
    const newStatus = statusCycle[task.status];
    
    // Optimistic UI update
    setTasks(tasks.map(t => t._id === task._id ? { ...t, status: newStatus } : t));
    
    try {
      await taskService.updateTask(task._id, { status: newStatus });
    } catch (error) {
      console.error("Failed to update status", error);
      // Revert if failed
      setTasks(tasks.map(t => t._id === task._id ? { ...t, status: task.status } : t));
    }
  };

  // Add Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      const createdTask = await taskService.createTask(newTask);
      setTasks([createdTask, ...tasks]);
      setIsModalOpen(false);
      setNewTask({ title: '', description: '', priority: 'Medium', deadline: '' });
    } catch (error) {
      console.error("Failed to create task", error);
      alert('Failed to create task');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6">
        <div className="absolute inset-0 bg-[#0a0a0a]/80 backdrop-blur-md z-50 flex flex-col items-center justify-center rounded-[2.5rem]">
        <Lock className="w-12 h-12 text-zinc-500 mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">Secure Task Module</h3>
        <p className="text-zinc-400 mb-6 text-center max-w-sm">
          Please log in to synchronize your intelligent task board and agent workflows.
        </p>
        <button onClick={handleTestLogin} className="bg-white hover:bg-zinc-200 text-black px-8 py-3 rounded-xl font-bold shadow-[0_0_15px_rgba(255,255,255,0.1)] transition hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]">
          Authenticate
        </button>
      </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1 relative">
      {loading ? (
        <div className="text-zinc-500 text-sm text-center mt-12 font-medium">Decrypting secure tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="text-zinc-500 text-sm text-center mt-12 font-medium">No tasks found in database. Create one!</div>
      ) : (
        tasks.map((task, i) => (
          <motion.div 
            key={task._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => handleStatusChange(task)}
            className="glass-panel p-5 rounded-2xl border-l-4 border-l-white hover:bg-white/[0.03] transition cursor-pointer group bg-[#0a0a0a] border border-white/10"
          >
            <div className="flex justify-between items-start mb-3">
              <h4 className="font-semibold text-white group-hover:text-zinc-300 transition text-lg">{task.title}</h4>
              <span className={`text-xs px-2.5 py-1 rounded-md font-bold tracking-wide border ${
                task.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                task.status === 'In Progress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {task.status}
              </span>
            </div>
            <p className="text-sm text-zinc-400 mb-5 line-clamp-2 leading-relaxed">{task.description}</p>
            
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <div className="flex items-center gap-1.5 font-mono">
                <Clock className="w-3.5 h-3.5" />
                <span>Due {new Date(task.deadline || Date.now()).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold tracking-wide uppercase">Progress</span>
                <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" style={{ width: task.status === 'Completed' ? '100%' : task.status === 'In Progress' ? '50%' : '10%' }}></div>
                </div>
              </div>
            </div>
          </motion.div>
        ))
      )}

      <button onClick={() => setIsModalOpen(true)} className="mt-4 w-full py-4 rounded-2xl border border-dashed border-white/20 text-zinc-500 hover:text-white hover:border-white/40 hover:bg-white/5 transition flex items-center justify-center gap-2 text-sm bg-transparent font-medium">
        <span className="text-xl leading-none">+</span> Add New Task
      </button>

      {/* Add Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0f0f11] border border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Create New Task</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white transition">
                <X className="w-5 h-5" />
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
    </div>
  );
}
