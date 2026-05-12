'use client';
import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, X, AlertTriangle, TrendingUp, TrendingDown, Minus, 
  Sparkles, ChevronLeft, ChevronRight, Filter, Target, Activity, Zap, 
  ShieldCheck, BrainCircuit, Calendar, Award, Trophy
} from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import dynamic from 'next/dynamic';

const AIOrb = dynamic(() => import('@/components/AIOrb'), { ssr: false });

// ── DATA ──────────────────────────────────────────────────────────────────────
const STUDENTS = [
  { id: 1, name: 'Priya Sharma', usn: '4SO22AI001', sem: 4, dept: 'CSE', attendance: 68, marks: [78, 62, 54], assignments: 52, risk: 'high',
    strengths: ['Problem Solving', 'Python'], weaknesses: ['Mathematics', 'Time Management'], trend: 'declining', health: 42 },
  { id: 2, name: 'Rahul Verma', usn: '4SO22AI002', sem: 4, dept: 'CSE', attendance: 92, marks: [85, 88, 92], assignments: 96, risk: 'low',
    strengths: ['DSA', 'Web Dev', 'Communication'], weaknesses: ['ML Theory'], trend: 'improving', health: 94 },
  { id: 3, name: 'Ananya Nair', usn: '4SO22AI003', sem: 6, dept: 'ISE', attendance: 81, marks: [72, 70, 74], assignments: 76, risk: 'medium',
    strengths: ['Database', 'Networks'], weaknesses: ['Algorithm Design'], trend: 'consistent', health: 76 },
  { id: 4, name: 'Kiran Patil', usn: '4SO22AI004', sem: 4, dept: 'ECE', attendance: 61, marks: [55, 48, 44], assignments: 38, risk: 'high',
    strengths: ['Hardware Concepts'], weaknesses: ['Coding', 'Attendance', 'Assignment Submission'], trend: 'declining', health: 35 },
  { id: 5, name: 'Sneha Reddy', usn: '4SO22AI005', sem: 6, dept: 'CSE', attendance: 89, marks: [82, 85, 90], assignments: 92, risk: 'low',
    strengths: ['ML', 'Research', 'Communication'], weaknesses: [], trend: 'improving', health: 91 },
];

const SUBJECTS = ['Data Structures', 'DBMS', 'Machine Learning', 'Networks'];
const EXAMS = ['IA 1', 'IA 2', 'IA 3'];

// ── COMPONENTS ────────────────────────────────────────────────────────────────

function HealthScore({ score }) {
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative w-24 h-24">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <motion.circle 
          cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth="8" 
          strokeLinecap="round" strokeDasharray="283"
          initial={{ strokeDashoffset: 283 }}
          animate={{ strokeDashoffset: 283 - (283 * score) / 100 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-black text-white leading-none">{score}</span>
        <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter mt-1">Health</span>
      </div>
    </div>
  );
}

function RadarChart({ data }) {
  const n = data.length;
  const r = 70, cx = 90, cy = 90;
  const angle = (i) => (i * 2 * Math.PI / n) - Math.PI / 2;
  const pt = (i, val, max = 100) => {
    const rv = (val / max) * r;
    return [cx + rv * Math.cos(angle(i)), cy + rv * Math.sin(angle(i))];
  };
  const axes = data.map((_, i) => [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))]);
  const polygon = data.map((d, i) => pt(i, d.value)).map(p => p.join(',')).join(' ');
  const gridPolygon = (f) => axes.map(([x, y]) => `${cx + (x - cx) * f},${cy + (y - cy) * f}`).join(' ');

  return (
    <svg width="180" height="180" className="mx-auto overflow-visible">
      <defs>
        <linearGradient id="radarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map(f => <polygon key={f} points={gridPolygon(f)} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />)}
      {axes.map(([x, y], i) => <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />)}
      <motion.polygon 
        initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
        points={polygon} fill="url(#radarGrad)" stroke="#6366f1" strokeWidth="2" 
      />
      {data.map((d, i) => {
        const [x, y] = [cx + (r + 18) * Math.cos(angle(i)), cy + (r + 18) * Math.sin(angle(i))];
        return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="#64748b" fontWeight="800" className="uppercase tracking-tighter">{d.label}</text>;
      })}
    </svg>
  );
}

export default function AnalyticsPage() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ sem: '', risk: '', trend: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState(null);
  const [aiInsight, setAiInsight] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [subject, setSubject] = useState(SUBJECTS[0]);

  const filtered = useMemo(() => STUDENTS.filter(s => {
    const q = search.toLowerCase();
    const matchQ = !q || s.name.toLowerCase().includes(q) || s.usn.toLowerCase().includes(q) || s.dept.toLowerCase().includes(q);
    const matchSem = !filters.sem || String(s.sem) === filters.sem;
    const matchRisk = !filters.risk || s.risk === filters.risk;
    const matchTrend = !filters.trend || s.trend === filters.trend;
    return matchQ && matchSem && matchRisk && matchTrend;
  }), [search, filters]);

  const generateInsight = async (s) => {
    setAiLoading(true); setAiInsight('');
    await new Promise(r => setTimeout(r, 1800));
    const avg = Math.round(s.marks.reduce((a, b) => a + b, 0) / s.marks.length);
    const insights = [
      `${s.name} is showing a ${s.trend} trend. Primary focus should be ${s.weaknesses[0] || 'advanced projects'}.`,
      `AI predicts a final grade of ${(avg + 5)}% if attendance improves to 85%.`,
      `Critical risk detected in ${s.weaknesses[1] || 'theoretical concepts'}. Recommend peer mentoring.`
    ];
    setAiInsight(insights.join(' '));
    setAiLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      
      {/* ── HEADER BANNERS ── */}
      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div 
            key="list-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="rounded-[2.5rem] p-10 text-white relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #1E1B4B 100%)' }}
          >
            <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
            <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-20"><AIOrb size={150} /></div>
            <div className="relative z-10 max-w-2xl">
              <div className="flex items-center gap-2 mb-4">
                <BrainCircuit className="w-5 h-5 text-indigo-400" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">Predictive Student Analytics</span>
              </div>
              <h1 className="text-5xl font-black tracking-tighter mb-4">Commander Intelligence</h1>
              <p className="text-indigo-100/70 text-lg font-medium leading-relaxed">
                Analyze student behavior, performance trends, and academic health in real-time. Use AI to predict risks before they become issues.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="profile-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="flex flex-col gap-6"
          >
            <button onClick={() => { setSelected(null); setAiInsight(''); }}
              className="flex items-center gap-2 text-slate-400 font-bold text-xs hover:text-white transition-colors uppercase tracking-widest">
              <ChevronLeft className="w-4 h-4" /> Return to Command Center
            </button>
            
            <div className="rounded-[2.5rem] p-8 text-white relative overflow-hidden border border-white/5"
              style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)' }}>
              <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
              <div className="absolute right-10 top-1/2 -translate-y-1/2 hidden md:block opacity-30"><AIOrb size={140} active /></div>
              
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                {/* 3D Profile Card Effect */}
                <motion.div 
                  whileHover={{ rotateY: 15, rotateX: -5 }}
                  className="w-40 h-40 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center relative overflow-hidden group shadow-2xl"
                  style={{ perspective: '1000px' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20" />
                  <span className="text-6xl font-black text-white relative z-10 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">{selected.name[0]}</span>
                  <div className="absolute bottom-2 left-2 right-2 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${selected.health}%` }} className="h-full bg-indigo-500" />
                  </div>
                </motion.div>

                <div className="flex-1 text-center md:text-left">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-3">
                    <h2 className="text-4xl font-black tracking-tighter">{selected.name}</h2>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      selected.risk === 'high' ? 'bg-red-500/20 border-red-500/30 text-red-400' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                    }`}>{selected.risk} risk profile</span>
                  </div>
                  <p className="text-slate-400 font-bold text-sm tracking-wide mb-6">{selected.usn} • {selected.dept} • SEMESTER {selected.sem}</p>
                  
                  <div className="flex flex-wrap justify-center md:justify-start gap-4">
                    <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/5">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Attendance</p>
                      <p className={`text-xl font-black ${selected.attendance < 75 ? 'text-red-400' : 'text-white'}`}>{selected.attendance}%</p>
                    </div>
                    <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/5">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Avg Marks</p>
                      <p className="text-xl font-black text-white">{Math.round(selected.marks.reduce((a,b)=>a+b,0)/selected.marks.length)}/100</p>
                    </div>
                    <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/5">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Engagement</p>
                      <p className="text-xl font-black text-white">{selected.assignments}%</p>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  <HealthScore score={selected.health} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT ── */}
      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div key="list-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            {/* Search Bar */}
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Intercept data by name, USN, or risk status..."
                  className="w-full bg-[#0F172A] border border-white/5 rounded-3xl py-5 pl-14 pr-6 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/30 transition-all shadow-2xl"
                />
              </div>
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`px-8 rounded-3xl border font-black text-xs uppercase tracking-widest transition-all ${
                  showFilters ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Filter className="w-4 h-4 mx-auto" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((s, i) => (
                <GlassCard 
                  key={s.id} delay={i * 0.05} tilt
                  className="p-6 cursor-pointer group"
                  onClick={() => setSelected(s)}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-xl shadow-lg group-hover:shadow-indigo-500/40 transition-all">
                        {s.name[0]}
                      </div>
                      <div>
                        <h3 className="font-black text-white text-base">{s.name}</h3>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{s.usn}</p>
                      </div>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${s.risk === 'high' ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-emerald-500 shadow-[0_0_8px_#10b981]'}`} />
                  </div>

                  <div className="space-y-4 mb-6">
                    <div>
                      <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                        <span>Attendance</span>
                        <span className={s.attendance < 75 ? 'text-red-400' : 'text-slate-300'}>{s.attendance}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${s.attendance}%` }} className={`h-full rounded-full ${s.attendance < 75 ? 'bg-red-500' : 'bg-indigo-500'}`} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                        <span>Academic Health</span>
                        <span className="text-slate-300">{s.health}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${s.health}%` }} className="h-full bg-emerald-500" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2">
                      <TrendingUp className={`w-4 h-4 ${s.trend === 'improving' ? 'text-emerald-400' : 'text-slate-600'}`} />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{s.trend}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                  </div>
                </GlassCard>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key="profile-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            
            {/* GRID 1: Analytics & Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <GlassCard className="lg:col-span-2 p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black text-white text-lg flex items-center gap-3">
                    <Activity className="w-5 h-5 text-indigo-400" /> Subject Proficiency Matrix
                  </h3>
                  <div className="flex gap-2">
                    {SUBJECTS.slice(0, 2).map(s => (
                      <button key={s} onClick={() => setSubject(s)} className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all ${subject===s ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400'}`}>{s}</button>
                    ))}
                  </div>
                </div>
                
                <div className="h-48 flex items-end gap-6 pb-2">
                  {selected.marks.map((m, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                      <div className="relative w-full flex flex-col items-center">
                         <span className="text-xs font-black text-white mb-2">{m}%</span>
                         <motion.div 
                          initial={{ height: 0 }} animate={{ height: `${m}%` }}
                          className="w-full rounded-2xl relative overflow-hidden"
                          style={{ background: `linear-gradient(180deg, ${m < 60 ? '#ef4444' : '#6366f1'}, #0F172A)` }}
                         >
                           <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                         </motion.div>
                      </div>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{EXAMS[i]}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-8 flex flex-col items-center justify-center">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6 self-start">Performance Radar</h3>
                <RadarChart data={[
                  { label: 'Marks', value: selected.health },
                  { label: 'ATTND', value: selected.attendance },
                  { label: 'ASGN', value: selected.assignments },
                  { label: 'GRWTH', value: selected.trend === 'improving' ? 90 : 50 },
                  { label: 'ENGAG', value: 70 },
                ]} />
              </GlassCard>
            </div>

            {/* GRID 2: AI Insights & Roadmaps */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <GlassCard className="lg:col-span-2 p-8 relative overflow-hidden" neon>
                <div className="absolute top-0 right-0 p-6 opacity-10"><Zap className="w-16 h-16 text-indigo-500" /></div>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black text-white text-lg flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-indigo-400" /> AI Diagnostic Summary
                  </h3>
                  <button 
                    onClick={() => generateInsight(selected)} 
                    disabled={aiLoading}
                    className="btn-glow px-6 py-2.5 flex items-center gap-2"
                  >
                    {aiLoading ? <Activity className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    {aiLoading ? 'Analyzing...' : 'Refresh AI Analysis'}
                  </button>
                </div>

                <div className="space-y-6">
                  {aiInsight ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10 text-indigo-100/80 leading-relaxed text-sm font-medium">
                       🤖 <span className="font-black text-indigo-400 ml-2">Commander AI:</span> {aiInsight}
                    </motion.div>
                  ) : (
                    <div className="py-10 text-center opacity-30">
                      <Target className="w-10 h-10 mx-auto mb-3" />
                      <p className="text-sm font-black uppercase tracking-widest">Awaiting Command Input</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-3xl bg-white/5 border border-white/5">
                      <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-3">Verified Strengths</h4>
                      <div className="flex flex-wrap gap-2">
                        {selected.strengths.map(s => <span key={s} className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20">{s}</span>)}
                      </div>
                    </div>
                    <div className="p-5 rounded-3xl bg-white/5 border border-white/5">
                      <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-3">Critical Deficiencies</h4>
                      <div className="flex flex-wrap gap-2">
                        {selected.weaknesses.map(w => <span key={w} className="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 text-[10px] font-black border border-red-500/20">{w}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>

              <div className="space-y-6">
                 <GlassCard className="p-6">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Academic Milestone</h3>
                    <div className="relative pl-6 before:absolute before:left-2 before:top-0 before:bottom-0 before:w-px before:bg-white/10">
                       {[
                         { title: 'Semester Goal', val: '8.5 CGPA', icon: <Award className="w-3 h-3" />, active: true },
                         { title: 'Project Phase 1', val: 'Verified', icon: <ShieldCheck className="w-3 h-3" />, active: true },
                         { title: 'Internship Ready', val: 'In Progress', icon: <Calendar className="w-3 h-3" />, active: false },
                       ].map((m, i) => (
                         <div key={i} className={`mb-6 last:mb-0 relative ${m.active ? 'opacity-100' : 'opacity-30'}`}>
                           <div className={`absolute -left-[21px] top-1 w-4 h-4 rounded-full border-2 bg-[#0F172A] flex items-center justify-center ${m.active ? 'border-indigo-500' : 'border-white/20'}`}>
                             {m.active && <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
                           </div>
                           <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{m.title}</p>
                           <p className="text-sm font-black text-white mt-0.5">{m.val}</p>
                         </div>
                       ))}
                    </div>
                 </GlassCard>

                 <GlassCard className="p-6 bg-gradient-to-br from-indigo-600/20 to-purple-600/20">
                    <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em] mb-3">Career Readiness</h3>
                    <div className="flex items-center gap-4">
                       <div className="flex-1">
                          <p className="text-2xl font-black text-white tracking-tighter">Gold Tier</p>
                          <p className="text-[10px] text-indigo-300 font-bold uppercase mt-1">Placement Eligibility</p>
                       </div>
                       <Trophy className="w-10 h-10 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                    </div>
                 </GlassCard>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
