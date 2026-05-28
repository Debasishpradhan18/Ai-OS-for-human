"use client";
import { motion } from 'framer-motion';
import { CheckSquare } from 'lucide-react';
import TaskBoard from '../../../components/dashboard/TaskBoard';

export default function TasksPage() {
  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center border border-blue-200">
          <CheckSquare className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Task Master</h1>
          <p className="text-gray-500">AI-orchestrated task execution and tracking</p>
        </div>
      </div>
      
      <div className="flex-1 glass-panel rounded-3xl p-6 overflow-hidden bg-white">
        <TaskBoard />
      </div>
    </div>
  );
}
