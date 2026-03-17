'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import {
  LayoutDashboard, Calendar, ClipboardList, PartyPopper, User,
  ChevronLeft, ChevronRight, GraduationCap,
  Timer, Map, ShoppingBag, ScanLine, BarChart3, Users, Megaphone, BrainCircuit,
  Moon, Sun
} from 'lucide-react';

const studentNav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/schedule', label: 'Schedule', icon: Calendar },
  { href: '/assignments', label: 'Assignments', icon: ClipboardList },
  { href: '/events', label: 'Events', icon: PartyPopper },
  { href: '/focus', label: 'Focus Mode', icon: Timer },
  { href: '/heatmap', label: 'Campus Map', icon: Map },
  { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
  { href: '/scanner', label: 'Scanner', icon: ScanLine },
  { href: '/profile', label: 'Profile', icon: User },
];

const teacherNav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/insights', label: 'AI Insights', icon: BrainCircuit },
  { href: '/assignments', label: 'Assignments', icon: ClipboardList },
  { href: '/students', label: 'Students', icon: Users },
  { href: '/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/events', label: 'Events', icon: PartyPopper },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { role, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = role === 'teacher' ? teacherNav : studentNav;

  return (
    <>
      {/* Mobile overlay */}
      <aside
        className={`fixed top-0 left-0 h-screen z-40 flex flex-col transition-all duration-300 ease-in-out ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
        style={{ background: 'linear-gradient(180deg, #312E81 0%, #4338CA 50%, #6366F1 100%)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm shrink-0">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <span className="text-white font-bold text-xl tracking-tight whitespace-nowrap">
              CampusFlow
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 mt-2 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-white/20 text-white shadow-lg shadow-indigo-900/20'
                    : 'text-indigo-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                  isActive ? 'scale-110' : 'group-hover:scale-110'
                }`} />
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User avatar */}
        <div className="px-3 pb-4">
          <div className={`flex items-center gap-3 px-3 py-3 rounded-xl bg-white/10 ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {user?.email?.[0]?.toUpperCase() || 'A'}
            </div>
            {!collapsed && (
              <div className="overflow-hidden flex-1">
                <p className="text-white text-sm font-semibold truncate">{user?.email?.split('@')[0] || 'Alex Johnson'}</p>
                <p className="text-indigo-300 text-xs truncate capitalize">{role} Account</p>
              </div>
            )}
          </div>
        </div>

        {/* Theme Toggle Button */}
        <div className={`px-3 pb-6 flex ${collapsed ? 'justify-center' : 'justify-start'}`}>
          <button 
            onClick={toggleTheme}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-indigo-200 hover:bg-white/10 hover:text-white w-full ${collapsed ? 'justify-center' : 'justify-start'}`}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 shrink-0" /> : <Moon className="w-5 h-5 shrink-0" />}
            {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-indigo-600 hover:bg-indigo-50 transition-colors z-50"
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {/* Spacer */}
      <div className={`shrink-0 transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-[260px]'}`} />
    </>
  );
}
