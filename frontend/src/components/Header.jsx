'use client';
import { Search, Bell, Plus, LogOut, Command, Sparkles, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header({ title, subtitle }) {
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 dark:border-white/5 bg-background/40 backdrop-blur-xl">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left: Title */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }} 
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-foreground tracking-tight">{title || 'Dashboard'}</h1>
            <div className="px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20">
              <Sparkles className="w-3 h-3 text-primary" />
            </div>
          </div>
          {subtitle && <p className="text-xs text-slate-500 font-medium tracking-wide uppercase mt-0.5">{subtitle}</p>}
        </motion.div>

        {/* Right: Actions */}
        <div className="flex items-center gap-4">
          {/* Futuristic Search */}
          <div 
            className={`hidden md:flex items-center gap-3 rounded-2xl px-4 py-2.5 transition-all duration-300 border ${
              isSearchFocused 
                ? 'w-80 bg-slate-100 dark:bg-white/5 border-primary/50 shadow-[0_0_20px_rgba(99,102,241,0.15)]' 
                : 'w-64 bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10'
            }`}
          >
            <Search className={`w-4 h-4 transition-colors ${isSearchFocused ? 'text-primary' : 'text-slate-500'}`} />
            <input
              type="text"
              placeholder="Search anything..."
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="bg-transparent text-sm outline-none w-full text-foreground placeholder:text-slate-500 font-medium"
            />
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/10 bg-white/5 text-[10px] text-slate-500 font-bold">
              <Command className="w-2.5 h-2.5" /> K
            </div>
          </div>

          {/* Icons Group */}
          <div className="flex items-center gap-1.5">
            {/* Notification */}
            <button className="relative p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-all group border border-transparent hover:border-slate-200 dark:hover:border-white/5">
              <Bell className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
            </button>

            {/* Quick Add */}
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-95 border border-primary/20"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Action</span>
            </button>
          </div>

          {/* Vertical Divider */}
          <div className="h-8 w-px bg-slate-200 dark:bg-white/5 mx-1" />

          {/* Avatar & Dropdown */}
          <div className="relative">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowMenu(!showMenu)}
              className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-black text-sm cursor-pointer shadow-lg shadow-primary/20 border border-white/10 uppercase relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              {user?.email?.charAt(0) || 'A'}
            </motion.div>
            
            <AnimatePresence>
              {showMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 py-2 z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5 mb-1">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Logged in as</p>
                    <p className="text-sm font-bold text-foreground truncate mt-0.5">{user?.email}</p>
                  </div>
                  
                  <button className="w-full text-left px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-3 transition-colors">
                    <User className="w-4 h-4" /> My Profile
                  </button>
                  
                  <button 
                    onClick={() => { setShowMenu(false); logout(); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-3 font-bold transition-colors mt-1"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
