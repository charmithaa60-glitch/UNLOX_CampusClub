'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X, Check, ArrowUpDown, Calendar, AlertTriangle, FileText, Search, Users, LayoutDashboard, Bookmark } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const API = 'http://localhost:5000/api';

export default function AssignmentsRoute() {
  const { role, loading } = useAuth();
  
  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
  
  if (role === 'teacher') return <TeacherAssignments />;
  return <StudentAssignments />;
}

// -------------------------------------------------------------------------------- //
// TEACHER VIEW
// -------------------------------------------------------------------------------- //
const emptyTeacherForm = { course: '', title: '', description: '', due_date: '', priority: 'Medium', status: 'Pending' };

function TeacherAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyTeacherForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await fetch(`${API}/assignments`).then(r => r.json());
      setAssignments(data);
    } catch { console.log('API unavailable'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        const res = await fetch(`${API}/assignments/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        const updated = await res.json();
        setAssignments(prev => prev.map(a => a.id === editId ? updated : a));
      } else {
        const res = await fetch(`${API}/assignments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        const created = await res.json();
        setAssignments(prev => [...prev, created]);
      }
    } catch { console.log('API error'); }
    setShowModal(false);
    setForm(emptyTeacherForm);
    setEditId(null);
  };

  const handleEdit = (item) => {
    setForm({ course: item.course, title: item.title, description: item.description || '', due_date: item.due_date, priority: item.priority || 'Medium', status: item.status });
    setEditId(item.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API}/assignments/${id}`, { method: 'DELETE' });
      setAssignments(prev => prev.filter(a => a.id !== id));
    } catch { console.log('API error'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Bookmark className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Assignment Management</h2>
            <p className="text-sm font-medium text-gray-500">Create and monitor coursework for your students.</p>
          </div>
        </div>
        <button onClick={() => { setForm(emptyTeacherForm); setEditId(null); setShowModal(true); }} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2">
          <Plus className="w-5 h-5" /> Create Assignment
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 font-bold">
                <th className="p-4 pl-6">Assignment Details</th>
                <th className="p-4">Course</th>
                <th className="p-4">Due Date</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {assignments.map(a => (
                <tr key={a.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="p-4 pl-6">
                    <p className="font-bold text-gray-900">{a.title}</p>
                    {a.description && <p className="text-xs font-medium text-gray-500 mt-1 line-clamp-1 max-w-md">{a.description}</p>}
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100/50">
                      {a.course}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-gray-600">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      {new Date(a.due_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(a)} className="p-2 bg-white border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600 rounded-lg shadow-sm transition-all"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(a.id)} className="p-2 bg-white border border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-600 rounded-lg shadow-sm transition-all"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-500 font-medium">No active assignments to display.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-[2rem] p-6 w-full max-w-lg shadow-2xl border border-gray-100" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-900">{editId ? 'Edit Assignment' : 'New Assignment'}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-gray-50 text-gray-500 hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Assignment Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="e.g. Midterm Project Phase 1" />
              </div>
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Course Name</label>
                <input required value={form.course} onChange={e => setForm({...form, course: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="e.g. CS201 Data Structures" />
              </div>
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Description (Optional)</label>
                <textarea rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium resize-none" placeholder="Provide assignment instructions here..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Due Date</label>
                  <input type="date" required value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-gray-700" />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Priority</label>
                  <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3.5 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">{editId ? 'Save Changes' : 'Publish Assignment'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------------------------- //
// STUDENT VIEW (Original Gamified Tracker)
// -------------------------------------------------------------------------------- //
function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [sortBy, setSortBy] = useState('due_date');
  const [loading, setLoading] = useState(true);
  
  // FEATURE 7: COLLABORATION MODE
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'groups'

  const load = async () => {
    try {
      const data = await fetch(`${API}/assignments`).then(r => r.json());
      setAssignments(data);
    } catch { console.log('API unavailable'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const sorted = [...assignments].sort((a, b) => {
    if (sortBy === 'due_date') return new Date(a.due_date) - new Date(b.due_date);
    if (sortBy === 'priority') {
      const order = { High: 0, Medium: 1, Low: 2 };
      return order[a.priority] - order[b.priority];
    }
    return a.course.localeCompare(b.course);
  });

  const toggleComplete = async (item) => {
    const newStatus = item.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await fetch(`${API}/assignments/${item.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...item, status: newStatus }) });
      setAssignments(prev => prev.map(a => a.id === item.id ? { ...a, status: newStatus } : a));
      
      if (newStatus === 'Completed') {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366F1', '#38BDF8', '#10B981', '#F59E0B']
        });
      }
    } catch { console.log('API error'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  const pending = sorted.filter(a => a.status === 'Pending');
  const completed = sorted.filter(a => a.status === 'Completed');

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Assignment Tracker</h2>
          <p className="text-sm font-medium text-gray-500 mt-1">{pending.length} pending · {completed.length} completed</p>
        </div>
        
        {/* FEATURE 7: TABS */}
        <div className="bg-gray-100/80 p-1.5 rounded-xl border border-gray-200/50 flex gap-1 w-full sm:w-auto overflow-hidden">
          <button 
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'tasks' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Bookmark className="w-4 h-4" /> My Tasks
          </button>
          <button 
            onClick={() => setActiveTab('groups')}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'groups' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
          >
            <Users className="w-4 h-4" /> Study Groups
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'tasks' ? (
          <motion.div key="tasks" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
            <div className="flex justify-end">
              <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm border border-gray-100">
                <ArrowUpDown className="w-4 h-4 text-gray-400" />
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="text-sm bg-transparent outline-none text-gray-600 font-medium">
                  <option value="due_date">Sort by Due Date</option>
                  <option value="priority">Sort by Priority</option>
                  <option value="course">Sort by Course</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 stagger-children">
              {pending.map(a => {
                const dueDate = new Date(a.due_date);
                const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
                const urgent = daysLeft <= 3 && daysLeft >= 0;
                const overdue = daysLeft < 0;

                return (
                  <div key={a.id} className={`bg-white rounded-2xl p-4 shadow-sm border transition-all hover:shadow-md group ${
                    overdue ? 'border-red-200' : urgent ? 'border-amber-200' : 'border-gray-100'
                  }`}>
                    <div className="flex items-start gap-4">
                      <button onClick={() => toggleComplete(a)} className="mt-1 w-6 h-6 rounded-lg border-[3px] border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all flex items-center justify-center shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="font-bold text-gray-900">{a.title}</h4>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${a.priority === 'High' ? 'bg-red-100 text-red-700' : a.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {a.priority}
                          </span>
                        </div>
                        {a.description && <p className="text-xs text-gray-500 font-medium mb-2">{a.description}</p>}
                        <div className="flex items-center gap-4 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-2 rounded-lg w-fit">
                          <span className="flex items-center gap-1.5 text-indigo-700"><Bookmark className="w-3.5 h-3.5" />{a.course}</span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                          {(urgent || overdue) && (
                            <span className={`flex items-center gap-1 font-black ${overdue ? 'text-red-500' : 'text-amber-500'}`}>
                              <AlertTriangle className="w-3.5 h-3.5" />
                              {overdue ? 'OVERDUE' : `${daysLeft} DAYS LEFT`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {pending.length === 0 && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-8 text-center">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4"><Check className="w-8 h-8" /></div>
                  <h3 className="text-lg font-bold text-emerald-900 mb-1">You are all caught up!</h3>
                  <p className="text-sm font-medium text-emerald-600/80">Great job staying on top of your assignments.</p>
                </div>
              )}
            </div>

            {completed.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  Completed <span className="bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">{completed.length}</span>
                </h3>
                <div className="space-y-2">
                  {completed.map(a => (
                    <div key={a.id} className="bg-white/50 backdrop-blur-sm rounded-2xl p-4 border border-gray-100/50 group hover:bg-white transition-colors">
                      <div className="flex items-center gap-3">
                        <button onClick={() => toggleComplete(a)} className="w-6 h-6 rounded-lg bg-emerald-500 shadow-md shadow-emerald-500/20 flex items-center justify-center shrink-0 border border-emerald-600">
                          <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                        </button>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-gray-400 line-through decoration-gray-300">{a.title}</p>
                          <p className="text-xs font-medium text-gray-300">{a.course}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="groups" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center">
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">CS201 Final Project Group</h3>
              <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">You share 3 tasks with Sarah and David. Collaborate on shared documents and track group progress.</p>
              
              <div className="flex justify-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white shadow-sm flex items-center justify-center text-indigo-700 font-bold text-sm z-30">Me</div>
                <div className="w-10 h-10 rounded-full bg-emerald-100 border-2 border-white shadow-sm flex items-center justify-center text-emerald-700 font-bold text-sm z-20 -ml-4">S</div>
                <div className="w-10 h-10 rounded-full bg-amber-100 border-2 border-white shadow-sm flex items-center justify-center text-amber-700 font-bold text-sm z-10 -ml-4">D</div>
              </div>

              <div className="space-y-3 text-left">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-900 text-sm">Database Schema Design</p>
                    <p className="text-xs text-gray-500">Assigned to: Sarah</p>
                  </div>
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-bold">Done</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-900 text-sm">API Development</p>
                    <p className="text-xs text-gray-500">Assigned to: You</p>
                  </div>
                  <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs font-bold">In Progress</span>
                </div>
              </div>

              <button className="mt-8 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all text-sm">
                Create New Study Group
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
