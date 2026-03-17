'use client';
import { useAuth } from '@/context/AuthContext';
import dynamic from 'next/dynamic';
import { useState, useEffect, useMemo } from 'react';
import StatCard from '@/components/StatCard';
import { 
  BookOpen, ClipboardCheck, CalendarDays, Clock, MapPin, 
  TrendingUp, TrendingDown, Flame, Star, AlertTriangle, Lightbulb, Trophy, Sparkles, Megaphone
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

const API = 'http://localhost:5000/api';

function StudentDashboard() {
  const [profile, setProfile] = useState({ name: 'Student' });
  const [schedules, setSchedules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New State
  const [mood, setMood] = useState(null); // 'Motivated', 'Tired', 'Stressed'
  const [optimizing, setOptimizing] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [p, s, a, e] = await Promise.all([
          fetch(`${API}/profile`).then(r => r.json()),
          fetch(`${API}/schedules`).then(r => r.json()),
          fetch(`${API}/assignments`).then(r => r.json()),
          fetch(`${API}/events`).then(r => r.json()),
        ]);
        setProfile(p);
        setSchedules(s);
        setAssignments(a);
        setEvents(e);
        
        // Mock Announcements
        setAnnouncements([
          { id: 1, title: 'Final Exam Schedule Updated', content: 'CS201 final exam has been moved to Thursday at 10 AM.', date: 'Today', priority: 'High Priority' },
          { id: 2, title: 'Extra Credit Opportunity', content: 'Attend the guest lecture tomorrow with Dr. Williams.', date: 'Yesterday', priority: 'Low Priority' }
        ]);
      } catch (err) {
        console.log('API not available, using defaults');
      }
      setLoading(false);
    }
    load();
  }, []);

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

  // Gamification Metrics
  const streakDays = Math.min(completedCount + 2, 7); // Mock logic
  const productivityScore = 40 + Math.floor((completedCount / totalAssignments) * 60);
  
  // Deadline Risk
  const upcomingDeadlines = useMemo(() => pendingAssignments.filter(a => {
    const daysLeft = Math.ceil((new Date(a.due_date) - new Date()) / (1000 * 60 * 60 * 24));
    return daysLeft <= 3 && daysLeft >= 0;
  }), [pendingAssignments]);

  const getMoodSuggestion = () => {
    if (mood === 'Motivated') return "You're fired up! 🚀 Tackle that hardest assignment right now or get a head start on next week's readings.";
    if (mood === 'Tired') return "Take it easy! 🛋️ Just organize your notes for 15 minutes or watch a class lecture recording instead of deep reading.";
    if (mood === 'Stressed') return "Breathe. 🧘‍♂️ Break your biggest task into 3 tiny steps. Try taking a walk and doing a 25-minute Pomodoro later.";
    return "How are you feeling today?";
  };

  const handleOptimize = () => {
    setOptimizing(true);
    setTimeout(() => setOptimizing(false), 1500);
  };

  const [showStudyPlan, setShowStudyPlan] = useState(false);

  // --- FEATURE 1: PREDICTIVE AI INSIGHTS ---
  const predictiveInsights = useMemo(() => {
    const insights = [];
    if (upcomingDeadlines.length >= 2) {
      insights.push({ type: 'danger', icon: <AlertTriangle className="w-5 h-5 text-red-600" />, title: "High Deadline Risk", message: `You have ${upcomingDeadlines.length} assignments due within 3 days. Focus on them now.` });
    }
    const todaysClasses = schedules.filter(s => s.day === todayDay).length;
    if (todaysClasses >= 4) {
      insights.push({ type: 'warning', icon: <Flame className="w-5 h-5 text-amber-600" />, title: "Heavy Schedule Today", message: "You have a packed day of classes. Try reviewing notes lightly instead of deep reading tonight." });
    }
    if (completedCount === 0 && pendingAssignments.length > 0) {
      insights.push({ type: 'info', icon: <TrendingDown className="w-5 h-5 text-blue-600" />, title: "Falling Behind", message: "You haven't completed any tasks recently. Try starting with an easy one to build momentum!" });
    }
    return insights;
  }, [upcomingDeadlines.length, schedules, todayDay, completedCount, pendingAssignments.length]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* FEATURE 1: PREDICTIVE INSIGHTS */}
      {predictiveInsights.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {predictiveInsights.map((insight, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
              className={`backdrop-blur-md border rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm 
                ${insight.type === 'danger' ? 'bg-red-50/80 border-red-200' : 
                  insight.type === 'warning' ? 'bg-amber-50/80 border-amber-200' : 
                  'bg-blue-50/80 border-blue-200'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 
                  ${insight.type === 'danger' ? 'bg-red-100' : insight.type === 'warning' ? 'bg-amber-100' : 'bg-blue-100'}`}>
                  {insight.icon}
                </div>
                <div>
                  <h3 className={`font-bold ${insight.type === 'danger' ? 'text-red-900' : insight.type === 'warning' ? 'text-amber-900' : 'text-blue-900'}`}>
                    {insight.title}
                  </h3>
                  <p className={`text-sm ${insight.type === 'danger' ? 'text-red-700' : insight.type === 'warning' ? 'text-amber-700' : 'text-blue-700'}`}>
                    {insight.message}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* FEATURE 2: SMART STUDY PLANNER */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-500 rounded-3xl p-6 text-white relative overflow-hidden shadow-xl shadow-indigo-600/20"
      >
        <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">{greeting()}, {profile.name?.split(' ')[0]} 👋</h2>
            <p className="text-indigo-100 mt-1 font-medium text-lg">Let&apos;s crush your academic goals today.</p>
          </div>
          <button 
            onClick={() => setShowStudyPlan(!showStudyPlan)}
            className="bg-white text-indigo-600 hover:bg-indigo-50 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md active:scale-95 whitespace-nowrap"
          >
            <Sparkles className="w-5 h-5" /> 
            {showStudyPlan ? 'Hide Study Plan' : 'Plan My Day'}
          </button>
        </div>

        {/* Study Plan Timeline Expansion */}
        {showStudyPlan && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            className="mt-6 pt-6 border-t border-white/20"
          >
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <CalendarDays className="w-5 h-5" /> Generated Study Timeline
            </h3>
            <div className="space-y-3">
              {[
                { time: '6:00 - 7:00 PM', task: pendingAssignments[0] ? `Study for ${pendingAssignments[0].course}` : 'Review Notes', type: 'study' },
                { time: '7:00 - 7:30 PM', task: 'Take a Break ☕', type: 'break' },
                { time: '7:30 - 8:30 PM', task: pendingAssignments[1] ? `Work on ${pendingAssignments[1].title}` : 'Read Textbook', type: 'study' },
              ].map((block, i) => (
                <div key={i} className={`flex items-center gap-4 p-3 rounded-xl ${block.type === 'break' ? 'bg-white/10 border border-white/20' : 'bg-white text-gray-900 shadow-sm'}`}>
                  <div className={`text-sm font-bold opacity-80 ${block.type === 'break' ? 'text-white' : 'text-indigo-600'} w-32`}>
                    {block.time}
                  </div>
                  <div className="font-bold flex-1">{block.task}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Primary Top Grid: Stats & Gamification */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gamified Stat 1: Streak */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-5 shadow-lg shadow-orange-500/20 text-white relative overflow-hidden group">
          <Flame className="absolute -right-4 -bottom-4 w-24 h-24 text-white/10 group-hover:scale-110 transition-transform duration-500" />
          <p className="text-sm font-bold text-orange-100 uppercase tracking-wider">Study Streak</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-extrabold">{streakDays}</span>
            <span className="text-lg font-medium text-orange-100">Days</span>
          </div>
          <div className="w-full h-1.5 bg-black/20 rounded-full mt-3 overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${(streakDays/7)*100}%` }} transition={{ duration: 1, delay: 0.3 }} className="h-full bg-white rounded-full" />
          </div>
        </motion.div>

        {/* Gamified Stat 2: Score */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl p-5 shadow-lg shadow-emerald-500/20 text-white relative overflow-hidden group">
          <Star className="absolute -right-4 -bottom-4 w-24 h-24 text-white/10 group-hover:scale-110 transition-transform duration-500" />
          <p className="text-sm font-bold text-emerald-100 uppercase tracking-wider">Productivity Score</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-4xl font-extrabold">{productivityScore}</span>
            <span className="text-lg font-medium text-emerald-100">%</span>
          </div>
          <p className="text-xs text-emerald-100 mt-3 font-medium flex items-center gap-1.5 opacity-90">
            <TrendingUp className="w-3.5 h-3.5" /> +12% from last week
          </p>
        </motion.div>

        <StatCard icon={<BookOpen className="w-6 h-6 text-indigo-600" />} iconBg="bg-indigo-100" label="Today's Classes" value={`${todayClasses.length} Classes`} subtitle={todayClasses[0] ? `Next: ${todayClasses[0].subject}` : 'No classes today'} />
        <StatCard icon={<ClipboardCheck className="w-6 h-6 text-amber-600" />} iconBg="bg-amber-100" label="Pending Tasks" value={`${pendingAssignments.length} Due`} subtitle={pendingAssignments[0] ? `Next: ${pendingAssignments[0].title}` : 'All caught up!'} />
      </div>

      {/* Main Widgets Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Today's Schedule & Assignments */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Mood Bar */}
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.2 }} className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-sm border border-gray-100/50">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" /> How are you feeling right now?
            </h3>
            <div className="flex gap-2 mb-4">
              {['Motivated', 'Tired', 'Stressed'].map(m => (
                <button key={m} onClick={() => setMood(m)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${mood === m ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {m === 'Motivated' && '🚀 '}
                  {m === 'Tired' && '🛋️ '}
                  {m === 'Stressed' && '🌪️ '}
                  {m}
                </button>
              ))}
            </div>
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 text-sm text-indigo-800 font-medium">
              {getMoodSuggestion()}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Schedule */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-sm border border-gray-100/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Clock className="w-4 h-4 text-indigo-500" /> Timeline</h3>
              </div>
              {todayClasses.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">No classes today 🎉</p>
              ) : (
                <div className="space-y-3">
                  {todayClasses.map((cls, i) => (
                    <motion.div whileHover={{ scale: 1.02 }} key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-white hover:shadow-md transition-all border border-gray-100 group cursor-pointer">
                      <div className="w-1.5 h-10 rounded-full shadow-sm" style={{ background: cls.color || '#6366F1' }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 truncate">{cls.subject}</p>
                        <p className="text-xs text-gray-500 font-medium">{cls.time_start} — {cls.time_end}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-2 py-1 rounded-md">
                        <MapPin className="w-3 h-3 mb-0.5 text-indigo-400" />
                        {cls.location}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Assignments */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-sm border border-gray-100/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-amber-500" /> Action Items</h3>
                <Link href="/assignments" className="text-xs font-bold text-indigo-600 hover:underline">View All</Link>
              </div>
              {pendingAssignments.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">All caught up! 🎉</p>
              ) : (
                <div className="space-y-3">
                  {pendingAssignments.slice(0, 4).map((a, i) => {
                    const dueDate = new Date(a.due_date);
                    const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
                    const urgent = daysLeft <= 3 && daysLeft >= 0;
                    return (
                      <motion.div whileHover={{ scale: 1.02 }} key={i} className={`p-3 rounded-xl border transition-all cursor-pointer shadow-sm hover:shadow-md ${urgent ? 'border-red-200 bg-red-50/50' : 'border-gray-100 bg-white'}`}>
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-sm text-gray-900 truncate">{a.title}</p>
                          <span className={`badge ${a.priority === 'High' ? 'badge-high' : a.priority === 'Medium' ? 'badge-medium' : 'badge-low'}`}>
                            {a.priority}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-1.5">
                          <p className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">{a.course}</p>
                          <p className={`text-xs font-bold ${urgent ? 'text-red-600' : 'text-gray-400'}`}>
                            {daysLeft <= 0 ? '! Overdue' : `⏱ ${daysLeft}d left`}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Leaderboard & Events */}
        <div className="space-y-6">
          
          {/* Study Leaderboard Widget */}
          <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ delay: 0.3 }} className="bg-gray-900 rounded-2xl p-1 shadow-lg border border-gray-800 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-indigo-500/20 to-transparent" />
            <div className="bg-gray-900 rounded-xl relative z-10 p-4">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Top Scholars
              </h3>
              <div className="space-y-3">
                {[
                  { name: profile.name, xp: productivityScore * 120, pos: 1, glow:'bg-amber-400/20 text-amber-400' },
                  { name: 'Sarah M.', xp: 8450, pos: 2, glow:'bg-gray-400/20 text-gray-400' },
                  { name: 'David L.', xp: 7920, pos: 3, glow:'bg-orange-700/20 text-orange-500' }
                ].map((s,i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${s.glow}`}>{s.pos}</div>
                      <p className="text-sm font-semibold text-gray-200">{s.name}</p>
                    </div>
                    <p className="text-xs font-bold text-indigo-400">{s.xp} XP</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Announcements Widget */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-sm border border-gray-100/50">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-indigo-500" /> Latest Announcements
            </h3>
            <div className="space-y-3">
              {announcements.map((a, i) => (
                <div key={i} className="p-3 rounded-xl bg-gray-50 border border-gray-100 relative group overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1 h-full ${a.priority.includes('High') ? 'bg-red-500' : 'bg-indigo-500'}`} />
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-gray-900 text-sm">{a.title}</h4>
                  </div>
                  <p className="text-xs text-gray-600 font-medium line-clamp-2">{a.content}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-2">{a.date}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Event Highlights */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-sm border border-gray-100/50">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-emerald-500" /> Upcoming Events
            </h3>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-2">No upcoming events</p>
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map((ev, i) => (
                  <motion.div whileHover={{ scale: 1.02, x: 5 }} key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-100 to-indigo-50 border border-indigo-100 flex flex-col items-center justify-center text-indigo-600 shadow-sm">
                      <span className="text-sm font-black leading-tight">{new Date(ev.date).getDate()}</span>
                      <span className="text-[9px] font-bold uppercase leading-none">{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-gray-900 truncate">{ev.name}</p>
                      <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide mt-0.5">{ev.time} · {ev.location}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            <Link href="/events" className="block w-full text-center mt-3 pt-3 border-t border-gray-100 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
              Explore Campus Calendar
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { role, user } = useAuth();
  
  if (!user) return null;
  
  return <StudentDashboard />;
}
