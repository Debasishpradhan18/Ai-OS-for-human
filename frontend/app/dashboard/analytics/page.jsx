"use client";
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import AnalyticsChart from '../../../components/dashboard/AnalyticsChart';

export default function AnalyticsPage() {
  const [token, setToken] = useState(null);
  
  useEffect(() => {
    setToken(localStorage.getItem('token'));
  }, []);

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center border border-green-200">
          <Activity className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Analytics</h1>
          <p className="text-gray-500">Real-time productivity intelligence and metrics</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto">
        <div className="glass-panel rounded-3xl p-6 mb-6 bg-white">
           <AnalyticsChart token={token} />
        </div>
      </div>
    </div>
  );
}
