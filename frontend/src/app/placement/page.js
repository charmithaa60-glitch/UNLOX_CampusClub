'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, TrendingUp, Building2, Users, Star, MapPin, ChevronRight, BookOpen, CheckCircle, Lock, Search } from 'lucide-react';
import dynamic from 'next/dynamic';

const AIOrb = dynamic(() => import('@/components/AIOrb'), { ssr: false });

// ── DATA ──────────────────────────────────────────────────────────────────────
const placementStats = {
  placementPercent: 87,
  highestPackage: '₹42 LPA',
  avgPackage: '₹6.8 LPA',
  totalPlaced: 312,
  totalEligible: 358,
};

const companies = [
  { name: 'Google', package: '₹42 LPA', hired: 2, logo: 'G', color: '#4285F4', year: 2025 },
  { name: 'Microsoft', package: '₹28 LPA', hired: 4, logo: 'M', color: '#00A4EF', year: 2025 },
  { name: 'Amazon', package: '₹18 LPA', hired: 8, logo: 'A', color: '#FF9900', year: 2025 },
  { name: 'TCS', package: '₹3.5 LPA', hired: 64, logo: 'T', color: '#6366f1', year: 2025 },
  { name: 'Infosys', package: '₹4 LPA', hired: 52, logo: 'I', color: '#007CC3', year: 2025 },
  { name: 'Wipro', package: '₹3.5 LPA', hired: 48, logo: 'W', color: '#8b5cf6', year: 2025 },
  { name: 'Accenture', package: '₹4.5 LPA', hired: 36, logo: 'Ac', color: '#a855f7', year: 2025 },
  { name: 'Deloitte', package: '₹7 LPA', hired: 18, logo: 'D', color: '#10b981', year: 2025 },
];

const deptStats = [
  { dept: 'CSE', placed: 94, total: 102, avg: '₹8.2 LPA' },
  { dept: 'ISE', placed: 78, total: 88, avg: '₹6.5 LPA' },
  { dept: 'ECE', placed: 65, total: 80, avg: '₹5.8 LPA' },
  { dept: 'EEE', placed: 42, total: 55, avg: '₹5.2 LPA' },
  { dept: 'MECH', placed: 33, total: 33, avg: '₹4.8 LPA' },
];

const drives = [
  { company: 'TCS', role: 'System Engineer', package: '₹3.5 LPA', date: '2026-05-20', cgpa: 6.5, branches: ['CSE', 'ISE', 'ECE'], color: 'from-blue-500 to-cyan-400' },
  { company: 'Infosys', role: 'Associate', package: '₹4.0 LPA', date: '2026-06-05', cgpa: 6.0, branches: ['CSE', 'ISE', 'EEE'], color: 'from-indigo-500 to-violet-500' },
  { company: 'Wipro', role: 'Project Engineer', package: '₹3.5 LPA', date: '2026-06-18', cgpa: 6.5, branches: ['CSE', 'ISE', 'ECE', 'EEE'], color: 'from-purple-500 to-pink-500' },
  { company: 'Accenture', role: 'ASE', package: '₹4.5 LPA', date: '2026-07-01', cgpa: 7.0, branches: ['CSE', 'ISE'], color: 'from-violet-600 to-indigo-600' },
];

const roadmap = [
  { sem: '1–2', focus: 'Build Fundamentals', tasks: ['C, C++, Data Structures basics', 'Communication Skills', 'Math & Aptitude'], done: true },
  { sem: '3–4', focus: 'DSA & Projects', tasks: ['Master DSA (Arrays, Trees, Graphs)', 'Build 2 personal projects', 'Learn Git & GitHub'], current: true },
  { sem: '5–6', focus: 'Internships', tasks: ['Apply for summer internships', 'Specialisation (AI/ML, Web, Cloud)', 'Open source contributions'] },
  { sem: '7–8', focus: 'Placements', tasks: ['Crack aptitude tests', 'Mock interviews', 'Resume & LinkedIn polish'] },
];

const aptitude = [
  { q: 'A train travels 60 km/h for 2.5 hours. How far?', opts: ['130 km','150 km','140 km','160 km'], ans: 1 },
  { q: 'What is 15% of 240?', opts: ['30','36','34','38'], ans: 1 },
  { q: 'Odd one: 2, 4, 8, 16, 32, 64, 96', opts: ['96','64','32','8'], ans: 0 },
];

const tabs = [
  { id: 'analytics', label: '📊 Analytics' },
  { id: 'drives', label: '📋 Upcoming Drives' },
  { id: 'roadmap', label: '🗺️ Roadmap' },
  { id: 'aptitude', label: '🧠 Aptitude Prep' },
  { id: 'eligibility', label: '✅ Eligibility' },
];

function CountUp({ end, duration = 1500, suffix = '' }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = end / (duration / 16);
    const t = setInterval(() => {
      start += step;
      if (start >= end) { setVal(end); clearInterval(t); } else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(t);
  }, [end, duration]);
  return <span>{val}{suffix}</span>;
}

export default function PlacementPage() {
  const [tab, setTab] = useState('analytics');
  const [cgpa, setCgpa] = useState('');
  const [eligible, setEligible] = useState(null);
  const [quizIdx, setQuizIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [quizDone, setQuizDone] = useState(false);
  const [saved, setSaved] = useState([]);
  const [compSearch, setCompSearch] = useState('');

  const checkEligibility = () => { const g = parseFloat(cgpa); if (!g) return; setEligible(drives.filter(d => g >= d.cgpa)); };
  const handleAnswer = (i) => { if (chosen !== null) return; setChosen(i); if (i === aptitude[quizIdx].ans) setScore(s => s + 1); };
  const nextQ = () => { if (quizIdx + 1 >= aptitude.length) { setQuizDone(true); return; } setQuizIdx(q => q + 1); setChosen(null); };
  const filteredCompanies = companies.filter(c => c.name.toLowerCase().includes(compSearch.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden p-8 text-white"
        style={{ background: 'linear-gradient(135deg,#0F0C29,#302B63,#6366F1)' }}>
        <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        <div className="absolute right-8 top-1/2 -translate-y-1/2 float-anim hidden lg:block"><AIOrb size={120} /></div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-5 h-5 text-amber-300" />
            <span className="text-amber-300 text-xs font-bold uppercase tracking-widest">Placement Hub — Batch 2025</span>
          </div>
          <h1 className="text-3xl font-extrabold mb-1">Your Career Launchpad 🚀</h1>
          <p className="text-indigo-200 text-sm mb-5">College-wide placement analytics, live drives & AI-powered preparation.</p>
          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Placement %', value: placementStats.placementPercent, suffix: '%', color: 'text-emerald-300' },
              { label: 'Highest Package', value: null, raw: placementStats.highestPackage, color: 'text-amber-300' },
              { label: 'Avg Package', value: null, raw: placementStats.avgPackage, color: 'text-indigo-300' },
              { label: 'Students Placed', value: placementStats.totalPlaced, color: 'text-pink-300' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <p className={`text-xl font-extrabold ${s.color}`}>
                  {s.value !== undefined && s.value !== null ? <CountUp end={s.value} suffix={s.suffix || ''} /> : s.raw}
                </p>
                <p className="text-xs text-white/60 font-medium mt-0.5">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === t.id ? 'sem-tab-active' : 'bg-white/80 text-gray-600 hover:bg-white border border-gray-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* ANALYTICS TAB */}
        {tab === 'analytics' && (
          <motion.div key="analytics" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            {/* Department Stats */}
            <div className="glass-card p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-indigo-500" />Department-wise Placement</h3>
              <div className="space-y-4">
                {deptStats.map((d, i) => {
                  const pct = Math.round((d.placed / d.total) * 100);
                  return (
                    <motion.div key={d.dept} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-bold text-gray-700 w-12">{d.dept}</span>
                        <div className="flex-1 mx-4">
                          <div className="w-full bg-gray-100 rounded-full h-3">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, delay: i * 0.07 }}
                              className="h-3 rounded-full"
                              style={{ background: `hsl(${pct * 1.2}, 70%, 55%)` }} />
                          </div>
                        </div>
                        <span className="font-extrabold text-indigo-700 w-10 text-right">{pct}%</span>
                        <span className="text-xs text-gray-400 ml-3 w-16 text-right">{d.avg} avg</span>
                      </div>
                      <p className="text-xs text-gray-400 pl-16">{d.placed}/{d.total} students placed</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Companies */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2"><Building2 className="w-5 h-5 text-purple-500" />Companies That Hired (2025)</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={compSearch} onChange={e => setCompSearch(e.target.value)}
                    placeholder="Search..." className="pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 w-40" />
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {filteredCompanies.map((c, i) => (
                  <motion.div key={c.name} initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -4, scale: 1.03 }}
                    className="p-4 rounded-2xl border border-gray-100 bg-white hover:shadow-lg transition-all cursor-default group">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm mb-3 shadow-md"
                      style={{ background: c.color }}>{c.logo}</div>
                    <h4 className="font-bold text-gray-800 text-sm">{c.name}</h4>
                    <p className="text-xs font-bold mt-0.5" style={{ color: c.color }}>{c.package}</p>
                    <p className="text-xs text-gray-400 mt-1">{c.hired} hired</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Placement % ring visual */}
            <div className="glass-card neon-card p-6 flex flex-col md:flex-row items-center gap-6">
              <div className="relative w-36 h-36 shrink-0">
                <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#e0e7ff" strokeWidth="12" />
                  <motion.circle cx="60" cy="60" r="50" fill="none" stroke="url(#grad)" strokeWidth="12"
                    strokeLinecap="round"
                    initial={{ strokeDasharray: '0 314' }}
                    animate={{ strokeDasharray: `${placementStats.placementPercent * 3.14} 314` }}
                    transition={{ duration: 1.4, ease: 'easeOut' }} />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%">
                      <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-indigo-700">{placementStats.placementPercent}%</span>
                  <span className="text-xs text-gray-500 font-medium">Placed</span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-gray-800 mb-2">College Placement Overview — 2025</h3>
                <p className="text-sm text-gray-600 mb-3">
                  <strong className="text-indigo-700">{placementStats.totalPlaced}</strong> out of <strong>{placementStats.totalEligible}</strong> eligible students received offers.
                  The highest package this year was <strong className="text-amber-600">{placementStats.highestPackage}</strong> (Google — CSE).
                </p>
                <div className="flex gap-4 flex-wrap text-sm">
                  <div className="flex items-center gap-1.5 text-emerald-600 font-semibold"><TrendingUp className="w-4 h-4" />+12% vs last year</div>
                  <div className="flex items-center gap-1.5 text-indigo-600 font-semibold"><Building2 className="w-4 h-4" />{companies.length} companies visited</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* DRIVES TAB */}
        {tab === 'drives' && (
          <motion.div key="drives" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {drives.map((d, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="glass-card p-5 relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-pointer">
                <div className={`absolute inset-0 bg-gradient-to-br ${d.color} opacity-5 group-hover:opacity-10 rounded-2xl transition-opacity`} />
                <div className="holo-shimmer absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${d.color} mb-2`}>{d.company}</div>
                  <h3 className="font-bold text-gray-800 text-lg">{d.role}</h3>
                  <p className="text-indigo-600 font-extrabold text-xl mt-1">{d.package}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-500">
                    <span>📅 {d.date}</span><span>📚 CGPA ≥ {d.cgpa}</span>
                  </div>
                  <div className="mt-2 flex gap-1 flex-wrap">
                    {d.branches.map(b => <span key={b} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-medium">{b}</span>)}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button className="flex-1 btn-glow flex items-center justify-center gap-1 text-sm">Apply <ChevronRight className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setSaved(s => s.includes(i) ? s.filter(x=>x!==i) : [...s,i])}
                      className={`px-3 py-2 rounded-xl border text-sm transition-all ${saved.includes(i) ? 'border-amber-400 bg-amber-50 text-amber-600' : 'border-gray-200 text-gray-400 hover:border-amber-300'}`}>
                      <Star className="w-4 h-4" fill={saved.includes(i) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* ROADMAP TAB */}
        {tab === 'roadmap' && (
          <motion.div key="roadmap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative pl-8">
            <div className="absolute left-3.5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-gray-200" />
            {roadmap.map((r, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }}
                className={`relative mb-6 glass-card p-5 ${r.current ? 'neon-card' : ''}`}>
                <div className={`absolute -left-[26px] top-5 w-5 h-5 rounded-full border-2 flex items-center justify-center
                  ${r.done ? 'bg-emerald-500 border-emerald-400' : r.current ? 'bg-indigo-600 border-indigo-400 orb-pulse' : 'bg-gray-200 border-gray-300'}`}>
                  {r.done ? <CheckCircle className="w-3 h-3 text-white" /> : r.current ? <div className="w-2 h-2 bg-white rounded-full" /> : <Lock className="w-3 h-3 text-gray-400" />}
                </div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">Sem {r.sem}</span>
                  {r.current && <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">← You are here</span>}
                </div>
                <h3 className="font-bold text-gray-800 text-lg mb-2">{r.focus}</h3>
                <ul className="space-y-1">
                  {r.tasks.map((t, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className={`w-1.5 h-1.5 rounded-full ${r.done ? 'bg-emerald-500' : r.current ? 'bg-indigo-500' : 'bg-gray-300'}`} />
                      {t}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* APTITUDE TAB */}
        {tab === 'aptitude' && (
          <motion.div key="apt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card neon-card p-8 max-w-2xl mx-auto">
            {quizDone ? (
              <div className="text-center space-y-4">
                <div className="text-5xl">🎯</div>
                <h2 className="text-2xl font-extrabold text-gray-800">Quiz Complete!</h2>
                <p className="text-indigo-600 font-bold text-xl">Score: {score}/{aptitude.length}</p>
                <button onClick={() => { setQuizIdx(0); setScore(0); setChosen(null); setQuizDone(false); }} className="btn-glow">Try Again</button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between">
                  <span className="text-xs text-indigo-500 font-bold uppercase tracking-wider">Q {quizIdx + 1}/{aptitude.length}</span>
                  <span className="text-xs font-bold text-emerald-600">Score: {score}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div className="score-bar" style={{ width: `${(quizIdx / aptitude.length) * 100}%` }} />
                </div>
                <h3 className="font-bold text-gray-800 text-lg">{aptitude[quizIdx].q}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {aptitude[quizIdx].opts.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(i)}
                      className={`p-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                        chosen === null ? 'border-gray-200 bg-white hover:border-indigo-400 text-gray-700'
                        : i === aptitude[quizIdx].ans ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : chosen === i ? 'border-red-400 bg-red-50 text-red-600'
                        : 'border-gray-200 bg-gray-50 text-gray-400'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
                {chosen !== null && <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={nextQ} className="btn-glow w-full">
                  {quizIdx + 1 >= aptitude.length ? 'See Results' : 'Next →'}
                </motion.button>}
              </div>
            )}
          </motion.div>
        )}

        {/* ELIGIBILITY TAB */}
        {tab === 'eligibility' && (
          <motion.div key="elig" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 space-y-4 max-w-2xl mx-auto">
            <h3 className="font-bold text-gray-800 text-lg">Check Your Eligibility</h3>
            <div className="flex gap-3">
              <input value={cgpa} onChange={e => setCgpa(e.target.value)} placeholder="Enter your CGPA (e.g. 7.2)"
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              <button onClick={checkEligibility} className="btn-glow">Check</button>
            </div>
            {eligible && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                <p className="text-sm font-semibold text-gray-600">{eligible.length} drive(s) match your CGPA of {cgpa}:</p>
                {eligible.length === 0
                  ? <p className="text-sm text-red-500">No drives match currently. Keep improving! 💪</p>
                  : eligible.map((d, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-indigo-100 bg-indigo-50/50">
                      <div><span className="font-bold text-indigo-700">{d.company}</span><span className="text-xs text-gray-500 ml-2">— {d.role}</span></div>
                      <span className="text-indigo-600 font-bold text-sm">{d.package}</span>
                    </div>
                  ))
                }
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
