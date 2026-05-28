"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, Target, CheckSquare, BrainCircuit, Activity, Database, Zap } from 'lucide-react';

const navItems = [
  { name: 'Workspace', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Goals', href: '/dashboard/goals', icon: Target },
  { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { name: 'AI Memory', href: '/dashboard/memory', icon: BrainCircuit },
  { name: 'Analytics', href: '/dashboard/analytics', icon: Activity },
  { name: 'Data Vault', href: '/dashboard/vault', icon: Database },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside 
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className="w-72 glass-panel border-r border-t-0 border-b-0 border-l-0 border-white/10 flex flex-col relative z-20 m-4 rounded-[2rem] bg-[#0a0a0a]"
    >
      <div className="h-28 flex items-center px-8 border-b border-white/5">
        <BrainCircuit className="w-8 h-8 text-white mr-3 animate-pulse shadow-[0_0_15px_rgba(255,255,255,0.4)] rounded-full bg-white/10 p-1" />
        <h2 className="text-2xl font-black tracking-tight text-white">
          NEXUS OS
        </h2>
      </div>
      
      <div className="flex-1 p-6 py-8 space-y-3 overflow-y-auto">
        <p className="px-4 text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6">Core Modules</p>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} className="relative group block">
              {isActive && (
                <motion.div 
                  layoutId="active-nav"
                  className="absolute inset-0 bg-white/5 rounded-2xl border border-white/10"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={`relative flex items-center px-5 py-4 rounded-2xl transition-all duration-300 ${isActive ? 'text-white font-bold' : 'text-zinc-400 font-medium hover:text-white hover:bg-white/5'}`}>
                <item.icon className={`w-5 h-5 mr-4 ${isActive ? 'animate-pulse text-white' : 'group-hover:scale-110 transition-transform'}`} />
                <span className="tracking-wide">{item.name}</span>
                {isActive && (
                  <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
      
      <div className="p-8 border-t border-white/5">
        <div onClick={() => alert('Redirecting to upgrade page...')} className="rounded-[2rem] p-5 relative overflow-hidden group cursor-pointer bg-[#0a0a0a] border border-white/10 shadow-sm hover:border-white/20 transition-all">
          <div className="absolute inset-0 bg-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/5">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Upgrade Plan</p>
              <p className="text-xs text-zinc-400">Unlock Premium Features</p>
            </div>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
