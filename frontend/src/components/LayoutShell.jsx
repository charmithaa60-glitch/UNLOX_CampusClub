'use client';
import Sidebar from './Sidebar';
import Header from './Header';
import dynamic from 'next/dynamic';

const Chatbot = dynamic(() => import('./Chatbot'), { ssr: false });
const ParticlesBackground = dynamic(() => import('./ParticlesBackground'), { ssr: false });
const SmartNotifications = dynamic(() => import('./SmartNotifications'), { ssr: false });
const CommandPalette = dynamic(() => import('./CommandPalette'), { ssr: false });
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';

const pageTitles = {
  '/': { title: 'Dashboard', subtitle: 'Your academic overview' },
  '/schedule': { title: 'Schedule', subtitle: 'Weekly timetable' },
  '/assignments': { title: 'Assignments', subtitle: 'Track your coursework' },
  '/events': { title: 'Events', subtitle: 'Campus happenings' },
  '/profile': { title: 'Profile', subtitle: 'Your information' },
  '/focus': { title: 'Focus Mode', subtitle: 'Deep work & Pomodoro' },
  '/heatmap': { title: 'Campus Heatmap', subtitle: 'Live activity density' },
  '/marketplace': { title: 'Marketplace', subtitle: 'Student classifieds' },
  '/scanner': { title: 'Notice Scanner', subtitle: 'Smart document extraction' },
};

export default function LayoutShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, loading } = useAuth();
  
  const current = pageTitles[pathname] || { title: 'CampusFlow', subtitle: 'Student Productivity' };
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  useEffect(() => {
    if (!loading && !user && !isAuthPage) {
      router.push('/login');
    }
    if (!loading && user) {
      const isStudentDashboard = pathname.startsWith('/student-dashboard');
      const isTeacherDashboard = pathname.startsWith('/teacher-dashboard');
      const isCoreDashboard = pathname === '/';

      if (isAuthPage) {
        router.push(role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard');
      } else if (role === 'student' && isTeacherDashboard) {
        router.push('/student-dashboard');
      } else if (role === 'teacher' && isStudentDashboard) {
        router.push('/teacher-dashboard');
      } else if (isCoreDashboard) {
        router.push(role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard');
      }
    }
  }, [user, loading, isAuthPage, router, role, pathname]);

  // FEATURE 11: OFFLINE CACHING
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const originalFetch = window.fetch;
      window.fetch = async function () {
        const url = arguments[0];
        try {
          const response = await originalFetch.apply(this, arguments);
          
          // Cache JSON responses for essential routes
          if (url.includes('/api/schedules') || url.includes('/api/assignments') || url.includes('/api/events')) {
            const clone = response.clone();
            clone.json().then(data => {
              localStorage.setItem(`cache_V1_${url}`, JSON.stringify(data));
            }).catch(e => console.warn('Cache error', e));
          }
          return response;

        } catch (error) {
          // If offline or fetch fails, fallback to local storage
          if (!navigator.onLine || error.message.includes('Network')) {
            console.warn('Network offline, attempting to load from cache for:', url);
            const cachedData = localStorage.getItem(`cache_V1_${url}`);
            
            if (cachedData) {
              return new Response(cachedData, {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
              });
            }
          }
          throw error;
        }
      };
    }
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
  }

  // Pure render for auth pages (login/signup) - unless already logged in, then show loading
  if (isAuthPage) {
    if (user && !loading) {
      return (
        <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      );
    }
    return children;
  }

  if (!user) return null; // Prevent flash of dashboard while redirecting

  return (
    <div className="flex min-h-screen bg-[#F5F7FB] relative overflow-hidden">
      <ParticlesBackground />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <Header title={current.title} subtitle={current.subtitle} />
        <main className="flex-1 p-6 overflow-auto relative rounded-tl-3xl bg-[#F5F7FB]/40 backdrop-blur-md shadow-[inset_0_4px_24px_rgba(0,0,0,0.02)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.98 }}
              transition={{ duration: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <SmartNotifications />
      <CommandPalette />
      <Chatbot />
    </div>
  );
}
