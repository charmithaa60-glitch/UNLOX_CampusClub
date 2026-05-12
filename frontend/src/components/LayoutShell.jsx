'use client';
import Sidebar from './Sidebar';
import Header from './Header';
import dynamic from 'next/dynamic';

const Chatbot = dynamic(() => import('./Chatbot'), { ssr: false });
const ParticlesBackground = dynamic(() => import('@/components/ParticlesBackground'), { ssr: false });
const SmartNotifications = dynamic(() => import('@/components/SmartNotifications'), { ssr: false });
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
  '/placement': { title: 'Placement Hub', subtitle: 'Career launchpad & drives' },
  '/analytics': { title: 'AI Analytics', subtitle: 'Student performance insights' },
  '/evaluate': { title: 'Smart Evaluation', subtitle: 'Grade with AI assistance' },
  '/topics': { title: 'AI Topic Insights', subtitle: 'Detect & address difficulty areas' },
  '/messages': { title: 'Messages', subtitle: 'Teacher ↔ Student communication' },
  '/semester-manager': { title: 'Semester Manager', subtitle: 'Manage subjects & student strength' },
};

export default function LayoutShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, loading } = useAuth();
  
  const current = pageTitles[pathname] || { title: 'CampusFlow', subtitle: 'Student Productivity' };
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  useEffect(() => {
    if (loading) return;

    // Not logged in → always go to login
    if (!user) {
      if (!isAuthPage) router.push('/login');
      return;
    }

    // Logged in on auth page → redirect to correct dashboard
    if (isAuthPage) {
      router.push(role === 'lecturer' || role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard');
      return;
    }

    // Role-based dashboard protection
    if (role === 'student' && pathname.startsWith('/teacher-dashboard')) {
      router.push('/student-dashboard');
    } else if ((role === 'lecturer' || role === 'teacher') && pathname.startsWith('/student-dashboard')) {
      router.push('/teacher-dashboard');
    } else if (pathname === '/') {
      router.push(role === 'lecturer' || role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard');
    }
  }, [user, loading, isAuthPage, router, role, pathname]);

  // FEATURE 11: OFFLINE CACHING (Temporarily disabled for debugging)
  /*
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const originalFetch = window.fetch;
      window.fetch = async function () {
        const url = arguments[0];
        try {
          const response = await originalFetch.apply(this, arguments);
          
          if (url.includes('/api/schedules') || url.includes('/api/assignments') || url.includes('/api/events')) {
            const clone = response.clone();
            clone.json().then(data => {
              localStorage.setItem(`cache_V1_${url}`, JSON.stringify(data));
            }).catch(e => console.warn('Cache error', e));
          }
          return response;

        } catch (error) {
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
  */

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-primary text-sm font-medium tracking-widest uppercase animate-pulse">Loading UNLOX...</p>
        </div>
      </div>
    );
  }

  // Pure render for auth pages (login/signup) - unless already logged in, then show loading
  if (isAuthPage) {
    if (user && !loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      );
    }
    return children;
  }

  if (!user) return null; // Prevent flash of dashboard while redirecting

  return (
    <div className="flex min-h-screen relative overflow-hidden bg-background bg-mesh">
      {/* Ambient glow blobs */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] rounded-full pointer-events-none bg-primary/5 blur-[120px]" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] rounded-full pointer-events-none bg-purple-500/5 blur-[100px]" />
      
      <ParticlesBackground />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <Header title={current.title} subtitle={current.subtitle} />
        <main className="flex-1 p-6 overflow-auto relative scroll-smooth">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 30, filter: 'blur(10px)', scale: 0.98 }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
              exit={{ opacity: 0, y: -20, filter: 'blur(10px)', scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
