'use client';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, BookOpen, BarChart3, Clock, AlertTriangle, Plus, UploadCloud, 
  Sparkles, TrendingUp, Filter, Search, ChevronRight, Zap, Target, Layers, Megaphone,
  Loader2, Download
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import GlassCard from '@/components/GlassCard';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { api } from '@/services/api';

const AIOrb = dynamic(() => import('@/components/AIOrb'), { ssr: false });

export default function TeacherDashboard({ profile }) {
  const router = useRouter();
  const [activeSem, setActiveSem] = useState('Sem 4');
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [reportSuccess, setReportSuccess] = useState(false);

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    setReportError(null);
    setReportSuccess(false);
    try {
      const data = await api.generateReport();
      if (data && data.csv) {
        const blob = new Blob([data.csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `CampusClub_Report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setReportSuccess(true);
        setTimeout(() => setReportSuccess(false), 3000);
      } else {
        throw new Error('Report data is empty');
      }
    } catch (err) {
      console.error('Failed to generate report:', err);
      setReportError(err.message || 'Failed to generate report.');
      setTimeout(() => setReportError(null), 5000);
    } finally {
      setGeneratingReport(false);
    }
  };
  
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const courses = [
    { name: 'Computer Science (CS101)', comp: 92, students: 85, color: '#6366f1' },
    { name: 'Data Structures (CS201)', comp: 74, students: 42, color: '#8b5cf6' },
    { name: 'Web Development (CS305)', comp: 95, students: 15, color: '#ec4899' },
  ];

  const alerts = [
    { name: 'Michael S.', usn: '4SO22AI001', msg: 'Missed last 3 assignments', risk: 'high' },
    { name: 'Emma R.', usn: '4SO22AI004', msg: 'Requested extension', risk: 'medium' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      
      {/* ── HEADER SECTION ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Welcome Banner */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 relative rounded-[2.5rem] p-8 text-white overflow-hidden shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #4F46E5 100%)' }}
        >
          <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
          <div className="absolute right-10 top-1/2 -translate-y-1/2 float-anim opacity-40">
            <AIOrb size={140} />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="px-2 py-1 rounded bg-white/20 border border-white/30">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Academic Intelligence Command</span>
            </div>
            <h2 className="text-4xl font-black tracking-tight mb-2">
              {greeting()}, Prof. {profile.name?.split(' ')[1] || profile.name} 👋
            </h2>
            <p className="text-white/70 font-medium text-lg max-w-md">
              AI analysis shows class engagement in CS201 is up by 12% this week.
            </p>
            <div className="flex gap-3 mt-8">
              <button className="btn-glow px-6 py-3 flex items-center gap-2">
                <Plus className="w-4 h-4" /> Broadcast Announcement
              </button>
              <button 
                onClick={handleGenerateReport}
                disabled={generatingReport}
                className="bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-bold border border-white/20 text-sm transition-all flex items-center gap-2"
              >
                {generatingReport ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                  </>
                ) : reportSuccess ? (
                  'Downloaded ✓'
                ) : (
                  <>
                    <Download className="w-4 h-4" /> Generate Reports
                  </>
                )}
              </button>
            </div>
            {reportError && (
              <p className="text-red-300 text-xs mt-2 font-medium bg-red-950/40 px-3 py-1.5 rounded-lg border border-red-500/30 inline-block">
                ⚠ {reportError}
              </p>
            )}
          </div>
        </motion.div>

        {/* AI Insight Widget */}
        <div className="space-y-4">
          <GlassCard className="p-6 relative overflow-hidden h-full">
            <div className="absolute top-0 right-0 p-4">
              <Zap className="w-5 h-5 text-primary opacity-20" />
            </div>
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">AI Teaching Insights</h3>
            <div className="space-y-4">
              <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10">
                <p className="text-xs text-primary font-bold mb-1">Concept Difficulty Alert</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  &quot;Recursive Trees&quot; has the lowest performance index (42%). Recommend scheduling a revision session.
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                <p className="text-xs text-emerald-500 dark:text-emerald-400 font-bold mb-1">Top Performer Growth</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  5 students moved from &apos;Medium&apos; to &apos;Low&apos; risk after the last lab session.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* ── STATS ROW ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users className="w-5 h-5 text-indigo-400" />} label="Total Students" value="128" subtitle="Across 4 Courses" />
        <StatCard icon={<BookOpen className="w-5 h-5 text-purple-400" />} label="Live Courses" value="3" subtitle="Sem 4 & 6" />
        <StatCard icon={<Layers className="w-5 h-5 text-pink-400" />} label="Pending Grades" value="42" subtitle="Assignments to review" />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-emerald-400" />} label="Engagement" value="+12%" subtitle="Higher than last week" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ── COURSE ANALYTICS ── */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-black text-foreground flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" /> Active Course Analytics
                </h3>
                <p className="text-xs text-slate-500 mt-1 font-bold uppercase tracking-widest">Performance & Completion Index</p>
              </div>
              <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                {['Sem 4', 'Sem 6'].map(sem => (
                  <button 
                    key={sem} 
                    onClick={() => setActiveSem(sem)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                      activeSem === sem ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-foreground'
                    }`}
                  >
                    {sem}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {courses.map((course, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative"
                >
                  <div className="flex justify-between items-end mb-3">
                    <div>
                      <h4 className="font-bold text-foreground text-base group-hover:text-primary transition-colors">{course.name}</h4>
                      <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-tighter">{course.students} Registered • 8 Pending Submissions</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-foreground tracking-tighter">{course.comp}%</span>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Engagement</p>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden relative border border-slate-200 dark:border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${course.comp}%` }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                      className="h-full rounded-full relative"
                      style={{ background: `linear-gradient(90deg, ${course.color}40, ${course.color})`, boxShadow: `0 0 15px ${course.color}60` }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>

          {/* Quick Search Section */}
          <GlassCard className="p-6">
            <h3 className="text-sm font-black text-foreground mb-4 uppercase tracking-[0.2em]">Smart Student Lookup</h3>
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="USN, Name, or Risk Level..."
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>
              <button 
                onClick={() => router.push('/analytics')}
                className="px-6 py-3 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-foreground dark:text-white rounded-2xl font-bold border border-slate-200 dark:border-white/10 transition-all text-sm flex items-center gap-2"
              >
                Advanced Search <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </GlassCard>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="space-y-6">
          
          {/* Action Hub */}
          <GlassCard className="p-6 relative overflow-hidden" neon>
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap className="w-12 h-12 text-primary" />
            </div>
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Commander Actions</h3>
            <div className="space-y-3">
              <button 
                onClick={() => router.push('/assignments')}
                className="w-full py-4 rounded-[1.25rem] bg-primary hover:bg-primary/90 text-white font-black text-sm shadow-xl shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <Plus className="w-5 h-5" /> NEW ASSIGNMENT
              </button>
              <button 
                onClick={() => router.push('/announcements')}
                className="w-full py-4 rounded-[1.25rem] bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-foreground dark:text-white font-black text-sm border border-slate-200 dark:border-white/10 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <Megaphone className="w-5 h-5" /> POST ANNOUNCEMENT
              </button>
            </div>
          </GlassCard>

          {/* Critical Alerts */}
          <GlassCard className="p-6 border-l-4 border-red-500/50">
            <h3 className="text-xs font-black text-red-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Priority Attention
            </h3>
            <div className="space-y-3">
              {alerts.map((alert, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-foreground text-sm">{alert.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold mt-0.5">{alert.usn}</p>
                    </div>
                    <button 
                      onClick={() => router.push('/analytics')}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                  <p className="text-xs text-red-500 font-medium">{alert.msg}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Quick Notification History */}
          <GlassCard className="p-6">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Recent Broadcasts</h3>
            <div className="space-y-4">
              {[
                { title: 'IA-2 Schedule', date: '2h ago', icon: <Clock className="w-3 h-3" /> },
                { title: 'Project Rubrics', date: 'Yesterday', icon: <Clock className="w-3 h-3" /> },
              ].map((notif, i) => (
                <div key={i} className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity cursor-default">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400">
                    {notif.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-foreground">{notif.title}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">{notif.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

        </div>
      </div>
    </div>
  );
}
