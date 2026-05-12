'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GanttChart, Plus, Trash2, Users, BookOpen, TrendingUp, Edit2, Check } from 'lucide-react';

const INITIAL_SEMESTERS = [
  {
    id: 1, sem: 'Semester 3', subjects: [
      { name: 'Data Structures', students: 78, color: '#6366f1' },
      { name: 'DBMS', students: 62, color: '#8b5cf6' },
      { name: 'Operating Systems', students: 78, color: '#a855f7' },
    ]
  },
  {
    id: 2, sem: 'Semester 4', subjects: [
      { name: 'Machine Learning', students: 55, color: '#ec4899' },
      { name: 'Computer Networks', students: 55, color: '#f43f5e' },
    ]
  },
  {
    id: 3, sem: 'Semester 6', subjects: [
      { name: 'Deep Learning', students: 40, color: '#f97316' },
      { name: 'Cloud Computing', students: 40, color: '#eab308' },
    ]
  },
];

function CapacityBar({ students, max = 90 }) {
  const pct = Math.min((students / max) * 100, 100);
  const color = pct > 90 ? '#ef4444' : pct > 70 ? '#6366f1' : '#10b981';
  return (
    <div className="mt-2">
      <div className="flex justify-between text-[10px] text-gray-400 mb-1">
        <span>{students} enrolled</span><span>{max} capacity</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1.5">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-1.5 rounded-full" style={{ background: color }} />
      </div>
    </div>
  );
}

export default function SemesterManagerPage() {
  const [semesters, setSemesters] = useState(INITIAL_SEMESTERS);
  const [activeSem, setActiveSem] = useState(1);
  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newCount, setNewCount] = useState('');

  const current = semesters.find(s => s.id === activeSem);
  const totalStudents = current?.subjects.reduce((a, s) => a + s.students, 0) || 0;
  const avgLoad = current ? Math.round(totalStudents / (current.subjects.length || 1)) : 0;

  const updateCount = (semId, idx, val) => {
    setSemesters(prev => prev.map(s => s.id === semId
      ? { ...s, subjects: s.subjects.map((sub, i) => i === idx ? { ...sub, students: Math.max(0, +val || 0) } : sub) }
      : s
    ));
  };

  const deleteSubject = (semId, idx) => {
    setSemesters(prev => prev.map(s => s.id === semId
      ? { ...s, subjects: s.subjects.filter((_, i) => i !== idx) }
      : s
    ));
  };

  const addSubject = () => {
    if (!newSubject.trim() || !newCount) return;
    const colors = ['#6366f1','#8b5cf6','#ec4899','#10b981','#f97316','#06b6d4'];
    setSemesters(prev => prev.map(s => s.id === activeSem
      ? { ...s, subjects: [...s.subjects, { name: newSubject.trim(), students: +newCount, color: colors[s.subjects.length % colors.length] }] }
      : s
    ));
    setNewSubject(''); setNewCount('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-7 text-white"
        style={{ background: 'linear-gradient(135deg,#1E1B4B,#0F766E,#059669)' }}>
        <div className="flex items-center gap-2 mb-2">
          <GanttChart className="w-5 h-5 text-emerald-300" />
          <span className="text-emerald-200 text-xs font-bold uppercase tracking-widest">Multi-Semester Manager</span>
        </div>
        <h1 className="text-3xl font-extrabold mb-1">Semester & Subject Control</h1>
        <p className="text-emerald-100 text-sm">Manage student strength across all your semesters and subjects.</p>
      </motion.div>

      {/* Semester Tabs */}
      <div className="flex gap-2 flex-wrap">
        {semesters.map(s => (
          <button key={s.id} onClick={() => setActiveSem(s.id)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeSem === s.id ? 'sem-tab-active' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s.sem}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Students', value: totalStudents, icon: Users, color: 'from-indigo-500 to-violet-600' },
          { label: 'Subjects', value: current?.subjects.length || 0, icon: BookOpen, color: 'from-emerald-500 to-teal-500' },
          { label: 'Avg per Subject', value: avgLoad, icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
        ].map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
            className={`rounded-2xl p-5 text-white bg-gradient-to-br ${c.color} shadow-lg`}>
            <c.icon className="w-6 h-6 mb-2 opacity-80" />
            <div className="text-3xl font-extrabold">
              <motion.span key={c.value} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{c.value}</motion.span>
            </div>
            <p className="text-sm opacity-80 font-medium">{c.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Subject Cards */}
      <AnimatePresence mode="wait">
        <motion.div key={activeSem} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {current?.subjects.map((sub, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="glass-card p-5 relative group"
              style={{ borderColor: sub.color + '40' }}>
              <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl" style={{ background: sub.color }} />
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-gray-800">{sub.name}</h3>
                  <p className="text-xs text-gray-400">{current.sem}</p>
                </div>
                <button onClick={() => deleteSubject(activeSem, i)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {editing === `${activeSem}-${i}` ? (
                  <div className="flex items-center gap-2">
                    <input type="number" value={editVal} onChange={e => setEditVal(e.target.value)}
                      className="w-20 border border-indigo-300 rounded-lg px-2 py-1 text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                    <button onClick={() => { updateCount(activeSem, i, editVal); setEditing(null); }}
                      className="p-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors">
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => { setEditing(`${activeSem}-${i}`); setEditVal(sub.students); }}
                    className="flex items-center gap-2 group/edit">
                    <span className="text-3xl font-extrabold" style={{ color: sub.color }}>{sub.students}</span>
                    <Edit2 className="w-3.5 h-3.5 text-gray-300 opacity-0 group-hover/edit:opacity-100 transition-opacity" />
                  </button>
                )}
                <span className="text-sm text-gray-400 font-medium">students</span>
              </div>
              <CapacityBar students={sub.students} />
            </motion.div>
          ))}

          {/* Add Subject Card */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (current?.subjects.length || 0) * 0.07 }}
            className="glass-card p-5 border-dashed border-2 border-gray-200 flex flex-col gap-3">
            <h3 className="font-bold text-gray-600 flex items-center gap-2"><Plus className="w-4 h-4" />Add Subject</h3>
            <input value={newSubject} onChange={e => setNewSubject(e.target.value)}
              placeholder="Subject name"
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            <input value={newCount} onChange={e => setNewCount(e.target.value)} type="number"
              placeholder="Number of students"
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            <button onClick={addSubject} className="btn-glow flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Add to {current?.sem}
            </button>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
