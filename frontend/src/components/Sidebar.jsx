'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Calendar, ClipboardList, PartyPopper, User,
  ChevronLeft, ChevronRight, GraduationCap,
  Timer, Map, ShoppingBag, ScanLine, Users, Megaphone, BrainCircuit,
  Moon, Sun, Trophy, MessageSquare, FlaskConical, BookMarked, GanttChart, Sparkles, LogOut
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const studentNav = [
  { href: '/student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/schedule', label: 'Schedule', icon: Calendar },
  { href: '/assignments', label: 'Assignments', icon: ClipboardList },
  { href: '/events', label: 'Events', icon: PartyPopper },
  { href: '/placement', label: 'Placement Hub', icon: Trophy },
  { href: '/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/focus', label: 'Focus Mode', icon: Timer },
  { href: '/heatmap', label: 'Campus Map', icon: Map },
  { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
  { href: '/scanner', label: 'Scanner', icon: ScanLine },
  { href: '/profile', label: 'Profile', icon: User },
];

const teacherNav = [
  { href: '/teacher-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/schedule', label: 'Schedule', icon: Calendar },
  { href: '/analytics', label: 'AI Analytics', icon: BrainCircuit },
  { href: '/semester-manager', label: 'Semester Manager', icon: GanttChart },
  { href: '/evaluate', label: 'Evaluate', icon: FlaskConical },
  { href: '/topics', label: 'AI Topics', icon: BookMarked },
  { href: '/assignments', label: 'Assignments', icon: ClipboardList },
  { href: '/students', label: 'Students', icon: Users },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/events', label: 'Events', icon: PartyPopper },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { role, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = (role === 'teacher' || role === 'lecturer') ? teacherNav : studentNav;

  return (
    <>
      <aside
        className={`fixed top-0 left-0 h-screen z-40 flex flex-col transition-all duration-300 ease-in-out ${collapsed ? 'w-[72px]' : 'w-[240px]'}`}
        style={{
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--card-border)',
          boxShadow: '4px 0 30px rgba(0,0,0,0.05)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-100 dark:border-white/5">
          <motion.div whileHover={{ scale: 1.08, rotate: 5 }}
            className="flex items-center justify-center w-10 h-10 rounded-xl shrink-0"
            style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))', boxShadow: '0 0 16px var(--primary-glow)' }}>
            <GraduationCap className="w-5 h-5 text-white" />
          </motion.div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                <span className="text-foreground font-black text-base tracking-tight">UNLOX</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-primary" />
                  <span className="text-primary text-[9px] font-bold uppercase tracking-widest">CampusClub</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!collapsed && (
          <div className="px-4 pt-3 pb-1">
            <div className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-center"
              style={{ 
                background: (role === 'teacher' || role === 'lecturer') ? 'rgba(168,85,247,0.12)' : 'rgba(99,102,241,0.12)', 
                color: (role === 'teacher' || role === 'lecturer') ? '#c084fc' : '#818cf8', 
                border: `1px solid ${(role === 'teacher' || role === 'lecturer') ? 'rgba(168,85,247,0.25)' : 'rgba(99,102,241,0.25)'}` 
              }}>
              {(role === 'teacher' || role === 'lecturer') ? '⚡ Lecturer Mode' : '🎓 Student Mode'}
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-2 mt-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <motion.div whileHover={{ x: collapsed ? 0 : 3 }} whileTap={{ scale: 0.97 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative group ${
                    isActive
                      ? 'text-foreground font-bold'
                      : 'text-slate-500 hover:text-foreground'
                  }`}
                  style={isActive ? {
                    background: 'var(--primary-glow)',
                    border: '1px solid rgba(99,102,241,0.2)',
                  } : {}}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-primary"
                      style={{ boxShadow: '0 0 8px var(--primary-glow)' }} />
                  )}
                  <Icon className={`w-4.5 h-4.5 shrink-0 transition-all duration-200 ${isActive ? 'text-primary' : 'group-hover:text-primary'}`} style={{ width: '18px', height: '18px' }} />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="whitespace-nowrap">
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && !collapsed && (
                    <motion.div layoutId="activeIndicator"
                      className="absolute right-2 w-1.5 h-1.5 rounded-full bg-primary"
                      style={{ boxShadow: '0 0 6px var(--primary-glow)' }} />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom: User + Theme + Logout */}
        <div className="px-2 pb-4 space-y-2 border-t border-slate-100 dark:border-white/5 pt-3">
          {/* User info */}
          <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${collapsed ? 'justify-center' : ''}`}
            style={{ background: 'var(--slate-50)' }}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-xs shrink-0"
              style={{ boxShadow: '0 0 10px rgba(245,158,11,0.4)' }}>
              {user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-foreground text-xs font-semibold truncate">{user?.email?.split('@')[0] || 'User'}</p>
                <p className="text-slate-500 text-[10px] capitalize">{role} account</p>
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button onClick={toggleTheme}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-foreground hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-sm ${collapsed ? 'justify-center' : ''}`}>
            {theme === 'dark' ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
            {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>

          {/* Logout */}
          <button onClick={logout}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-500/8 transition-all text-sm ${collapsed ? 'justify-center' : ''}`}>
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3.5 top-20 w-7 h-7 rounded-full flex items-center justify-center transition-all z-50 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/10 shadow-lg"
          style={{ boxShadow: '0 0 12px rgba(99,102,241,0.1)' }}>
          {collapsed ? <ChevronRight className="w-3.5 h-3.5 text-primary" /> : <ChevronLeft className="w-3.5 h-3.5 text-primary" />}
        </button>
      </aside>

      {/* Spacer */}
      <div className={`shrink-0 transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-[240px]'}`} />
    </>
  );
}
