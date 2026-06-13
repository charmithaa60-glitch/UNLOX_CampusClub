'use client';
import { useAuth } from '@/context/AuthContext';
import { useState, useEffect, useMemo } from 'react';
import StatCard from '@/components/StatCard';
import GlassCard from '@/components/GlassCard';
import {
  BookOpen, ClipboardCheck, CalendarDays, Clock, MapPin,
  TrendingUp, Flame, Star, AlertTriangle, Lightbulb, Trophy, Sparkles, Megaphone, ChevronRight, Zap, Target, Activity, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { api } from '@/services/api';

const AIOrb = dynamic(() => import('@/components/AIOrb'), { ssr: false });

function StudentDashboard() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mood, setMood] = useState(null);
  const [showStudyPlan, setShowStudyPlan] = useState(false);

  // 🔥 n8n Webhook Function
  async function sendToN8N(message) {
    try {
      const response = await fetch("http://localhost:5678/webhook/campusflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message })
      });
      const data = await response.json();
      alert(data.reply || "AI workflow triggered!");
    } catch (error) {
      console.error("Error connecting to n8n:", error);
      alert("n8n connection failed. Please ensure n8n is running.");
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        const [s, a, e, ann] = await Promise.all([
          api.getSchedules('student'),
          api.getAssignments('student'),
          api.getEvents('student'),
          api.getAnnouncements('student')
        ]);

        setSchedules(s);
        setAssignments(a);
        setEvents(e);
        setAnnouncements(ann);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      }
      setLoading(false);
    }
    if (user) loadData();
  }, [user]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const todayDay = useMemo(() => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()], []);
  const todayClasses = useMemo(() => schedules.filter(s => s.day === todayDay), [schedules, todayDay]);
  const pendingAssignments = useMemo(() => assignments.filter(a => a.status === 'Pending').sort((a,b) => new Date(a.due_date) - new Date(b.due_date)), [assignments]);
  const completedCount = useMemo(() => assignments.filter(a => a.status === 'Completed').length, [assignments]);
  const totalAssignments = assignments.length || 1;
  const progressPercent = Math.round((completedCount / totalAssignments) * 100);

  const upcomingEvents = useMemo(() => events
    .filter(e => new Date(e.date) >= new Date(new Date().toDateString()))
    .slice(0, 3), [events]);

  const streakDays = Math.min(completedCount + 2, 7);
  const productivityScore = 40 + Math.floor((completedCount / totalAssignments) * 60);
  
  const upcomingDeadlines = useMemo(() => pendingAssignments.filter(a => {
    const daysLeft = Math.ceil((new Date(a.due_date) - new Date()) / (1000 * 60 * 60 * 24));
    return daysLeft <= 3 && daysLeft >= 0;
  }), [pendingAssignments]);

  const getMoodSuggestion = () => {
    if (mood === 'Motivated') return "You're fired up! 🚀 Tackle that hardest assignment right now.";
    if (mood === 'Tired') return "Take it easy! 🛋️ Just organize your notes for 15 minutes.";
    if (mood === 'Stressed') return "Breathe. 🧘‍♂️ Break your biggest task into 3 tiny steps.";
    return "How are you feeling today?";
  };

  const predictiveInsights = useMemo(() => {
    const insights = [];
    if (upcomingDeadlines.length >= 2) {
      insights.push({ type: 'danger', icon: <AlertTriangle className="w-5 h-5 text-red-400" />, title: "Deadline Alert", message: `${upcomingDeadlines.length} tasks due soon.` });
    }
    if (completedCount === 0 && pendingAssignments.length > 0) {
      insights.push({ type: 'info', icon: <TrendingUp className="w-5 h-5 text-indigo-400" />, title: "AI Tip", message: "Start with a small task to build momentum." });
    }
    return insights;
  }, [upcomingDeadlines.length, completedCount, pendingAssignments.length]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
        <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-xs">Syncing your campus pulse</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      
      {/* ── HEADER BANNERS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Greeting Banner */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 relative rounded-[2rem] p-8 text-white overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}
        >
          <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
          <div className="absolute right-[-10%] top-[-10%] w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px]" />
          <div className="absolute right-10 top-1/2 -translate-y-1/2 float-anim hidden md:block">
            <AIOrb size={130} active />
          </div>

          <div className="relative z-10 max-w-lg">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span className="text-xs font-black uppercase tracking-widest text-indigo-300">Intelligent Campus Dashboard</span>
            </div>
            <h2 className="text-4xl font-black tracking-tight mb-2">{greeting()}, {user?.name?.split(' ')[0]} 👋</h2>
            <p className="text-indigo-100/70 font-medium text-lg leading-relaxed mb-6">
              Welcome back to your academic hub. We&apos;ve updated your schedule for {user?.department} - Semester {user?.semester}.
            </p>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={() => sendToN8N("Create study plan for today")}
                className="btn-glow flex items-center gap-2 px-6 py-3"
              >
                <Sparkles className="w-4 h-4" /> Ask AI Assistant
              </button>
              <button 
                onClick={() => setShowStudyPlan(!showStudyPlan)}
                className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all backdrop-blur-md border border-white/10 text-sm"
              >
                <CalendarDays className="w-4 h-4" /> {showStudyPlan ? 'Hide Plan' : 'View AI Plan'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Predictive Insights Mini Panel */}
        <div className="space-y-4">
          <AnimatePresence>
            {predictiveInsights.map((insight, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className={`glass-card p-5 border-l-4 ${insight.type === 'danger' ? 'border-red-500' : 'border-indigo-500'}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl ${insight.type === 'danger' ? 'bg-red-500/10' : 'bg-indigo-500/10'}`}>
                    {insight.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-white text-sm">{insight.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{insight.message}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Mood Widget */}
          <GlassCard className="p-5">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Today&apos;s Vibe</h3>
            <div className="flex gap-2 mb-4">
              {['Motivated', 'Tired', 'Stressed'].map(m => (
                <button 
                  key={m} 
                  onClick={() => setMood(m)} 
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border ${
                    mood === m ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-xs text-indigo-300 font-medium">
              <Lightbulb className="w-4 h-4 shrink-0 text-amber-400" />
              {getMoodSuggestion()}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* ── GAMIFIED STATS ROW ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5 relative group overflow-hidden" neon>
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 opacity-50" />
          <Flame className="absolute -right-2 -bottom-2 w-20 h-20 text-orange-500/20 group-hover:scale-110 transition-transform" />
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest relative z-10">Study Streak</p>
          <div className="flex items-baseline gap-2 mt-2 relative z-10">
            <span className="text-4xl font-black text-white">{streakDays}</span>
            <span className="text-xs font-bold text-orange-400 uppercase">Days Fire</span>
          </div>
          <div className="mt-4 flex gap-1 relative z-10">
            {[1,2,3,4,5,6,7].map(d => (
              <div key={d} className={`h-1 flex-1 rounded-full ${d <= streakDays ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]' : 'bg-white/10'}`} />
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 opacity-50" />
          <Target className="absolute -right-2 -bottom-2 w-20 h-20 text-emerald-500/20 group-hover:scale-110 transition-transform" />
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest relative z-10">Productivity Index</p>
          <div className="flex items-baseline gap-2 mt-2 relative z-10">
            <span className="text-4xl font-black text-white">{productivityScore}</span>
            <span className="text-xs font-bold text-emerald-400">/ 100</span>
          </div>
          <div className="mt-4 w-full bg-white/5 rounded-full h-1 relative z-10">
            <motion.div initial={{ width: 0 }} animate={{ width: `${productivityScore}%` }} className="h-full bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
          </div>
        </GlassCard>

        <StatCard icon={<BookOpen className="w-5 h-5 text-indigo-400" />} label="Next Class" value={todayClasses[0]?.subject || 'Free Day'} subtitle={todayClasses[0] ? `Starts at ${todayClasses[0].time_start}` : 'Enjoy your time'} />
        <StatCard icon={<Trophy className="w-5 h-5 text-amber-400" />} label="Placement Hub" value="87% Placed" subtitle="Check latest drives" />
      </div>

      {/* ── MAIN GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Schedule & Tasks */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Timeline */}
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-white text-base flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-400" /> Dynamic Timeline
                </h3>
                <span className="text-[10px] font-bold text-indigo-400 uppercase bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">{todayDay}</span>
              </div>
              <div className="space-y-4">
                {todayClasses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 opacity-40">
                    <Zap className="w-8 h-8 mb-2" />
                    <p className="text-slate-500 text-sm mt-1">Here&apos;s your academic overview for today.</p>
                  </div>
                ) : (
                  todayClasses.map((cls, i) => (
                    <motion.div 
                      key={i} 
                      whileHover={{ x: 5 }}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group"
                    >
                      <div className="w-2 h-10 rounded-full" style={{ background: cls.color || '#6366F1', boxShadow: `0 0 10px ${cls.color || '#6366F1'}40` }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white text-sm truncate">{cls.subject}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{cls.time_start} — {cls.time_end}</p>
                      </div>
                      <Link href="/schedule" className="p-2 rounded-xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </Link>
                    </motion.div>
                  ))
                )}
              </div>
            </GlassCard>

            {/* Tasks */}
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-white text-base flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-amber-400" /> Focus Items
                </h3>
                <Link href="/assignments" className="text-[10px] font-bold text-slate-400 uppercase hover:text-white transition-colors">View All</Link>
              </div>
              <div className="space-y-3">
                {pendingAssignments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 opacity-40">
                    <Star className="w-8 h-8 mb-2" />
                    <p className="text-sm font-bold">Zero pending items</p>
                  </div>
                ) : (
                  pendingAssignments.slice(0, 4).map((a, i) => (
                    <motion.div 
                      key={i} 
                      whileHover={{ y: -2 }}
                      className="p-4 rounded-2xl border border-white/5 bg-[#0F172A]/60 shadow-lg relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 p-2">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter ${
                          a.priority === 'High' ? 'bg-red-500 text-white' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>{a.priority} Priority</span>
                      </div>
                      <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">{a.subject}</p>
                      <p className="font-bold text-white text-sm line-clamp-1">{a.title}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <div className="flex-1 bg-white/5 h-1 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500/40 w-1/3" />
                        </div>
                        <span className="text-[9px] font-bold text-slate-500">Due {new Date(a.due_date).toLocaleDateString()}</span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>

          {/* AI Activity Heatmap Placeholder */}
          <GlassCard className="p-6 h-48 flex items-center justify-center">
            <div className="text-center">
              <Activity className="w-8 h-8 text-indigo-400 mx-auto mb-3 opacity-20" />
              <h3 className="text-sm font-black text-foreground mb-4 uppercase tracking-[0.2em]">Today&apos;s Schedule</h3>
              <p className="text-xs text-slate-500 mt-2">Visualizing your engagement metrics over the last 30 days</p>
            </div>
          </GlassCard>
        </div>

        {/* Right Column: News & Events */}
        <div className="space-y-6">
          {/* Announcements */}
          <GlassCard className="p-6">
            <h3 className="font-black text-white text-base flex items-center gap-2 mb-6">
              <Megaphone className="w-4 h-4 text-indigo-400" /> Command Center
            </h3>
            <div className="space-y-4">
              {announcements.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No recent broadcasts</p>
              ) : (
                announcements.slice(0, 3).map((a, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5 relative group hover:border-indigo-500/30 transition-all">
                    <div className={`absolute top-0 left-0 w-1 h-full rounded-l-2xl ${a.priority === 'High' ? 'bg-red-500' : 'bg-indigo-500'}`} />
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-white text-sm truncate pr-10">{a.title}</h4>
                      <span className="text-[9px] font-black text-slate-500 uppercase">{new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{a.content}</p>
                  </div>
                ))
              )}
            </div>
          </GlassCard>

          {/* Upcoming Events */}
          <GlassCard className="p-6">
            <h3 className="font-black text-white text-base flex items-center gap-2 mb-6">
              <CalendarDays className="w-4 h-4 text-emerald-400" /> Campus Pulse
            </h3>
            <div className="space-y-4">
              {upcomingEvents.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No upcoming events</p>
              ) : (
                upcomingEvents.map((ev, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-all cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center justify-center text-emerald-400 shrink-0 group-hover:bg-emerald-500/20">
                      <span className="text-lg font-black leading-none">{new Date(ev.date).getDate()}</span>
                      <span className="text-[8px] font-black uppercase tracking-tighter">{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white truncate">{ev.title}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <p className="text-[10px] text-slate-500 font-bold uppercase truncate">{ev.location}</p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

      </div>

      {/* Floating AI Hub Overlay (Bottom Right) */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-4 pointer-events-none">
        <AnimatePresence>
          {showStudyPlan && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="w-80 glass-card neon-card p-6 pointer-events-auto"
            >
              <h3 className="font-black text-white text-sm mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" /> AI Dynamic Plan
              </h3>
              <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-indigo-500/20">
                {[
                  { time: '18:00', task: 'Revise ' + (assignments[0]?.subject || 'Topics'), icon: <BookOpen className="w-3 h-3" /> },
                  { time: '19:30', task: 'Dinner & Break', icon: <Clock className="w-3 h-3" /> },
                  { time: '20:15', task: 'Focus Session', icon: <Target className="w-3 h-3" /> },
                ].map((item, i) => (
                  <div key={i} className="pl-6 relative">
                    <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-[#0F172A] border-2 border-indigo-500 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                    </div>
                    <p className="text-[10px] font-black text-indigo-400">{item.time}</p>
                    <p className="text-xs font-bold text-white mt-0.5">{item.task}</p>
                  </div>
                ))}
              </div>
              <button className="w-full mt-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all">
                Export to Calendar
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

export default function DashboardPage() {
  const { role, user } = useAuth();
  if (!user) return null;
  return <StudentDashboard />;
}