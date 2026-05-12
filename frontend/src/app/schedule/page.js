'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X, MapPin, User as UserIcon, Loader2, BookOpen, Sparkles, Calendar as CalendarIcon, Clock, Layers, Hash } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { motion, AnimatePresence } from 'framer-motion';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];
const COLORS = [
  { bg: 'rgba(99,102,241,0.15)', border: 'rgba(99,102,241,0.4)', text: '#818cf8', glow: '0 0 20px rgba(99,102,241,0.3)' }, // Indigo
  { bg: 'rgba(168,85,247,0.15)', border: 'rgba(168,85,247,0.4)', text: '#a78bfa', glow: '0 0 20px rgba(168,85,247,0.3)' }, // Purple
  { bg: 'rgba(236,72,153,0.15)', border: 'rgba(236,72,153,0.4)', text: '#f472b6', glow: '0 0 20px rgba(236,72,153,0.3)' }, // Pink
  { bg: 'rgba(20,184,166,0.15)', border: 'rgba(20,184,166,0.4)', text: '#2dd4bf', glow: '0 0 20px rgba(20,184,166,0.3)' }, // Teal
  { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', text: '#fbbf24', glow: '0 0 20px rgba(245,158,11,0.3)' }, // Amber
];

const emptyForm = { 
  subject: '', 
  day: 'Monday', 
  start_time: '09:00', 
  end_time: '10:00', 
  room: '', 
  section: 'A',
  target_semester: '',
  target_department: '',
  type: 'Lecture'
};

export default function SchedulePage() {
  const { role, user, loading: authLoading } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filterSem, setFilterSem] = useState('');
  const [filterDept, setFilterDept] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getSchedules(role);
      setSchedules(data);
    } catch (err) { console.error('Failed to load schedules:', err); }
    setLoading(false);
  };

  useEffect(() => { 
    if (user) load(); 
  }, [user, role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editId) {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/schedules/${editId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(form)
        });
        const updated = await res.json();
        if (!res.ok) throw new Error(updated.error || 'Update failed');
        setSchedules(prev => prev.map(s => s._id === editId ? updated : s));
      } else {
        const created = await api.createSchedule(form);
        setSchedules(prev => [...prev, created]);
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditId(null);
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleEdit = (item) => {
    setForm({ 
      subject: item.subject, 
      day: item.day, 
      start_time: item.start_time, 
      end_time: item.end_time, 
      room: item.room || '', 
      section: item.section || 'A',
      target_semester: item.target_semester,
      target_department: item.target_department,
      type: item.type || 'Lecture'
    });
    setEditId(item._id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Execute deletion protocol for this schedule entry?')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/schedules/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Delete failed');
      setSchedules(prev => prev.filter(s => s._id !== id));
    } catch (err) { alert(err.message); }
  };

  const getClassesForSlot = (day, hour) => {
    return schedules.filter(s => {
      const start = parseInt(s.start_time?.split(':')[0]);
      const end = parseInt(s.end_time?.split(':')[0]);
      const h = parseInt(hour.split(':')[0]);
      const semMatch = filterSem ? s.target_semester.toString() === filterSem : true;
      const deptMatch = filterDept ? s.target_department === filterDept : true;
      return s.day === day && h >= start && h < end && semMatch && deptMatch;
    });
  };

  const isLecturer = role === 'teacher' || role === 'lecturer';

  if (authLoading || loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
      <div className="relative">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
      </div>
      <p className="text-slate-400 font-bold tracking-widest text-xs uppercase animate-pulse">Synchronizing Timetable Neurons...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex items-center justify-between flex-wrap gap-6 p-8 rounded-[2.5rem] relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/5 to-transparent pointer-events-none" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
            <CalendarIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-foreground tracking-tight flex items-center gap-3">
              Academic Timetable
              <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/30 uppercase tracking-widest">v2.0 AI-Sync</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
              {isLecturer ? 'Strategic Class Orchestration Module' : 'Personalized Academic Roadmap Matrix'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          {isLecturer && (
            <>
              <select 
                value={filterSem} 
                onChange={e => setFilterSem(e.target.value)}
                className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white rounded-xl px-4 py-2 text-sm outline-none focus:border-primary transition-all"
              >
                <option value="" className="bg-background text-foreground">All Semesters</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} className="bg-background text-foreground">{s}th Sem</option>)}
              </select>
              <button 
                onClick={() => { setForm(emptyForm); setEditId(null); setShowModal(true); }} 
                className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-2xl font-black shadow-xl shadow-primary/20 active:scale-95 transition-all flex items-center gap-3 group"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                Deploy Session
              </button>
            </>
          )}
        </div>
      </div>

      {/* Timetable Grid */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-[3rem] shadow-2xl overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr className="bg-slate-100/50 dark:bg-white/2">
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] w-28 text-left pl-10 border-r border-slate-200 dark:border-white/5">Timeline</th>
                {DAYS.map(day => (
                  <th key={day} className="p-6 text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-[0.3em] text-center border-r border-slate-200 dark:border-white/5 last:border-0">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map((hour, idx) => (
                <tr key={hour} className="border-t border-slate-200 dark:border-white/5 group hover:bg-slate-50 dark:hover:bg-white/[0.01] transition-colors">
                  <td className="p-6 text-[11px] text-slate-400 dark:text-slate-500 font-black align-middle pl-10 border-r border-slate-200 dark:border-white/5 group-hover:text-primary transition-colors">{hour}</td>
                  {DAYS.map(day => {
                    const classes = getClassesForSlot(day, hour);
                    return (
                      <td key={day} className="p-3 align-top min-h-[100px] border-r border-slate-200 dark:border-white/5 last:border-0 relative group/cell">
                        <AnimatePresence mode="popLayout">
                          {classes.map((cls, cIdx) => {
                            const style = COLORS[cIdx % COLORS.length];
                            return (
                              <motion.div
                                key={cls._id}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                onClick={() => isLecturer && handleEdit(cls)}
                                className="rounded-[1.25rem] p-4 mb-3 relative cursor-pointer border backdrop-blur-md group-hover/cell:shadow-2xl transition-all"
                                style={{ 
                                  backgroundColor: style.bg, 
                                  borderColor: style.border,
                                  boxShadow: style.glow
                                }}
                              >
                                <div className="flex justify-between items-start mb-2">
                                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/50">{cls.type || 'LECTURE'}</span>
                                  {isLecturer && <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={(e) => { e.stopPropagation(); handleDelete(cls._id); }} className="p-1 hover:text-red-500 text-slate-400"><Trash2 className="w-3 h-3" /></button>
                                  </div>}
                                </div>
                                <p className="font-black text-foreground dark:text-white text-sm tracking-tight mb-2 leading-tight">{cls.subject}</p>
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-2 text-[10px] text-slate-600 dark:text-white/60 font-bold">
                                    <MapPin className="w-3 h-3" style={{ color: style.text }} /> {cls.room}
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] text-slate-600 dark:text-white/60 font-bold">
                                    <Layers className="w-3 h-3" style={{ color: style.text }} /> {cls.target_semester}th Sem • Sec {cls.section}
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}
                        </AnimatePresence>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 dark:bg-[#080C18]/80 backdrop-blur-xl" onClick={() => setShowModal(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-white/10 max-h-[90vh] overflow-y-auto relative" 
              onClick={e => e.stopPropagation()}
            >
              <div className="absolute top-0 right-0 p-8">
                <button onClick={() => setShowModal(false)} className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-foreground dark:hover:text-white transition-all"><X className="w-6 h-6" /></button>
              </div>

              <div className="flex items-center gap-5 mb-10">
                <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                  {editId ? <Edit3 className="w-7 h-7 text-white" /> : <Plus className="w-7 h-7 text-white" />}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-foreground dark:text-white">{editId ? 'Modify Strategy' : 'Initialize Session'}</h3>
                  <p className="text-slate-500 text-sm font-medium tracking-wide uppercase mt-1">Academic Deployment Terminal</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">Subject Nomenclature</label>
                    <div className="relative group">
                      <BookOpen className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600 group-focus-within:text-primary transition-colors" />
                      <input required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full pl-14 pr-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary focus:bg-slate-100 dark:focus:bg-white/[0.08] transition-all" placeholder="e.g. Neural Networks & Deep Learning" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">Target Semester</label>
                    <select required value={form.target_semester} onChange={e => setForm({...form, target_semester: e.target.value})} className="w-full px-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary transition-all appearance-none cursor-pointer">
                      <option value="" className="bg-white dark:bg-slate-900">Select Sem</option>
                      {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} className="bg-white dark:bg-slate-900">{s}th Semester</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">Academic Department</label>
                    <select required value={form.target_department} onChange={e => setForm({...form, target_department: e.target.value})} className="w-full px-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary transition-all appearance-none cursor-pointer">
                      <option value="" className="bg-white dark:bg-slate-900">Select Dept</option>
                      {['AIML', 'CSE', 'ECE', 'ISE', 'MECH', 'CIVIL'].map(d => <option key={d} value={d} className="bg-white dark:bg-slate-900">{d}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">Day of Operations</label>
                    <select value={form.day} onChange={e => setForm({...form, day: e.target.value})} className="w-full px-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary transition-all appearance-none cursor-pointer">
                      {DAYS.map(d => <option key={d} className="bg-white dark:bg-slate-900">{d}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">Section</label>
                    <div className="relative group">
                      <Hash className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600" />
                      <input required value={form.section} onChange={e => setForm({...form, section: e.target.value.toUpperCase()})} className="w-full pl-14 pr-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary transition-all" placeholder="e.g. A" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">Start Time</label>
                    <div className="relative group">
                      <Clock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600" />
                      <input type="time" required value={form.start_time} onChange={e => setForm({...form, start_time: e.target.value})} className="w-full pl-14 pr-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary transition-all" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">End Time</label>
                    <div className="relative group">
                      <Clock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600" />
                      <input type="time" required value={form.end_time} onChange={e => setForm({...form, end_time: e.target.value})} className="w-full pl-14 pr-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary transition-all" />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3 ml-1">Location / Laboratory</label>
                    <div className="relative group">
                      <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600" />
                      <input value={form.room} onChange={e => setForm({...form, room: e.target.value})} className="w-full pl-14 pr-6 py-4.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-foreground dark:text-white font-bold outline-none focus:border-primary transition-all" placeholder="e.g. Quantum Lab 402" />
                    </div>
                  </div>
                </div>

                <div className="flex gap-6 pt-10">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 rounded-2xl border border-slate-200 dark:border-white/10 text-xs font-black text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all uppercase tracking-[0.2em]">Abort</button>
                  <button type="submit" disabled={submitting} className="flex-[2] bg-primary hover:bg-primary/90 text-white py-5 rounded-2xl text-xs font-black shadow-2xl shadow-primary/30 active:scale-[0.98] transition-all uppercase tracking-[0.2em] flex items-center justify-center gap-3">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        {editId ? 'Update Session' : 'Finalize Deployment'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
