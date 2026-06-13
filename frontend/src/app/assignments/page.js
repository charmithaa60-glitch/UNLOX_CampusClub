'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X, Check, ArrowUpDown, Calendar, AlertTriangle, Bookmark, Loader2, Target, Sparkles, Download, Eye, FileText, ExternalLink, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/services/api';

export default function AssignmentsRoute() {
  const { role, loading: authLoading, user } = useAuth();
  
  if (authLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
  if (!user) return <div className="p-8 text-center">Please login to view assignments.</div>;
  
  if (role === 'teacher' || role === 'lecturer') return <TeacherAssignments />;
  return <StudentAssignments />;
}

// -------------------------------------------------------------------------------- //
// TEACHER VIEW
// -------------------------------------------------------------------------------- //
const emptyTeacherForm = { 
  subject: '', 
  title: '', 
  description: '', 
  due_date: '', 
  priority: 'Medium', 
  target_semester: '', 
  target_department: '',
  max_marks: 100 
};

function TeacherAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyTeacherForm);
  const [files, setFiles] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const load = async () => {
    try {
      const data = await api.getAssignments('teacher');
      setAssignments(data);
    } catch (err) { console.error('Failed to load assignments:', err); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setUploadProgress(10);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => formData.append(key, form[key]));
      files.forEach(file => formData.append('files', file));

      setUploadProgress(30);
      let resData;
      if (editId) {
        // Edit logic - for simplicity in this demo, we'll focus on creation with files
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/assignments/${editId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(form)
        });
        resData = await res.json();
        setAssignments(prev => prev.map(a => a._id === editId ? resData : a));
      } else {
        setUploadProgress(50);
        resData = await api.createAssignmentWithFiles(formData);
        setUploadProgress(100);
        setAssignments(prev => [resData, ...prev]);
      }

      setTimeout(() => {
        setShowModal(false);
        setForm(emptyTeacherForm);
        setFiles([]);
        setEditId(null);
        setUploadProgress(0);
      }, 500);

    } catch (err) { 
      alert(err.message);
      setUploadProgress(0);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setForm({ 
      subject: item.subject, 
      title: item.title, 
      description: item.description || '', 
      due_date: item.due_date.split('T')[0], 
      priority: item.priority || 'Medium',
      target_semester: item.target_semester,
      target_department: item.target_department,
      max_marks: item.max_marks || 100
    });
    setEditId(item._id);
    setFiles([]); // For edit, we might want to show existing files, but starting fresh for now
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Execute deletion protocol for this assignment? All associated files will be purged.')) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/assignments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setAssignments(prev => prev.filter(a => a._id !== id));
    } catch (err) { console.error('Delete failed:', err); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Loader2 className="w-8 h-8 text-primary animate-spin" />
      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest animate-pulse">Syncing Assignment Vault...</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="flex items-center justify-between flex-wrap gap-4 glass-panel p-6 rounded-[2rem] shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
            <Bookmark className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-foreground tracking-tight">Assignment Command</h2>
            <p className="text-sm font-medium text-slate-500">Deploy and manage coursework with attached materials.</p>
          </div>
        </div>
        <button onClick={() => { setForm(emptyTeacherForm); setEditId(null); setFiles([]); setShowModal(true); }} 
          className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center gap-2">
          <Plus className="w-5 h-5" /> Create Assignment
        </button>
      </div>

      <div className="glass-panel rounded-[2rem] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-white/2 border-b border-slate-200 dark:border-white/5 text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="p-4 pl-8">Assignment Details</th>
                <th className="p-4">Target Audience</th>
                <th className="p-4">Due Date</th>
                <th className="p-4 text-right pr-8">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {assignments.map(a => (
                <tr key={a._id} className="hover:bg-slate-50 dark:hover:bg-white/[0.01] transition-colors group">
                  <td className="p-4 pl-8">
                    <p className="font-bold text-foreground">{a.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-black text-primary uppercase tracking-widest">{a.subject}</span>
                      {a.attachments?.length > 0 && (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-slate-400">
                           • <Target className="w-3 h-3" /> {a.attachments.length} files
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/5 text-primary text-[10px] font-bold border border-primary/10 w-fit">
                        {a.target_department}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{a.target_semester}th Semester</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-500">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {new Date(a.due_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4 pr-8 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(a)} className="p-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-500 hover:text-primary rounded-lg shadow-sm transition-all"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(a._id)} className="p-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-500 hover:text-red-500 rounded-lg shadow-sm transition-all"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-500 font-medium italic">No assignments deployed to the network.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} 
            className="bg-background dark:bg-slate-900 rounded-[2.5rem] p-8 w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-white/10 max-h-[95vh] overflow-y-auto relative" 
            onClick={e => e.stopPropagation()}>
            
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                  {editId ? <Edit3 className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-foreground">{editId ? 'Modify Strategy' : 'Initialize Session'}</h3>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Assignment Parameters</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-foreground transition-all"><X className="w-6 h-6" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label htmlFor="mission-title" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Mission Title</label>
                  <input 
                    id="mission-title"
                    required 
                    autoComplete="off"
                    value={form.title} 
                    onChange={e => setForm(prev => ({...prev, title: e.target.value}))} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-primary outline-none transition-all font-bold text-foreground relative z-10" 
                    placeholder="e.g. Quantum Computing Research Phase 1" 
                  />
                </div>
                
                <div>
                  <label htmlFor="mission-subject" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Subject</label>
                  <input 
                    id="mission-subject"
                    required 
                    value={form.subject} 
                    onChange={e => setForm(prev => ({...prev, subject: e.target.value}))} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-primary outline-none transition-all font-bold text-foreground relative z-10" 
                    placeholder="e.g. Physics II" 
                  />
                </div>

                <div>
                  <label htmlFor="mission-priority" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Priority Index</label>
                  <select 
                    id="mission-priority"
                    value={form.priority} 
                    onChange={e => setForm(prev => ({...prev, priority: e.target.value}))} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-primary outline-none font-bold text-foreground relative z-10">
                    <option className="text-gray-900 bg-white">Low</option>
                    <option className="text-gray-900 bg-white">Medium</option>
                    <option className="text-gray-900 bg-white">High</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="mission-semester" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Target Semester</label>
                  <select 
                    id="mission-semester"
                    required 
                    value={form.target_semester} 
                    onChange={e => setForm(prev => ({...prev, target_semester: e.target.value}))} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-primary outline-none font-bold text-foreground relative z-10">
                    <option value="" className="text-gray-900 bg-white">Select Sem</option>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} className="text-gray-900 bg-white">{s}th Semester</option>)}
                  </select>
                </div>

                <div>
                  <label htmlFor="mission-dept" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Department</label>
                  <select 
                    id="mission-dept"
                    required 
                    value={form.target_department} 
                    onChange={e => setForm(prev => ({...prev, target_department: e.target.value}))} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-primary outline-none font-bold text-foreground relative z-10">
                    <option value="" className="text-gray-900 bg-white">Select Dept</option>
                    {['AIML', 'CSE', 'ECE', 'ISE', 'MECH', 'CIVIL'].map(d => <option key={d} value={d} className="text-gray-900 bg-white">{d}</option>)}
                  </select>
                </div>

                <div className="col-span-2">
                  <label htmlFor="mission-deadline" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Deadline Horizon</label>
                  <input 
                    id="mission-deadline"
                    type="date" 
                    required 
                    value={form.due_date} 
                    onChange={e => setForm(prev => ({...prev, due_date: e.target.value}))} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-primary outline-none font-bold text-foreground relative z-10" 
                  />
                </div>

                <div className="col-span-2">
                  <label htmlFor="mission-desc" className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Mission Intelligence (Description)</label>
                  <textarea 
                    id="mission-desc"
                    rows={3} 
                    value={form.description} 
                    onChange={e => setForm(prev => ({...prev, description: e.target.value}))} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-primary outline-none transition-all font-bold text-foreground resize-none relative z-10" 
                    placeholder="Enter strategic instructions..." 
                  />
                </div>

                {/* Futuristic Upload Zone */}
                <div className="col-span-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">Tactical Material Attachments</label>
                  <div className="relative group">
                    <input type="file" multiple onChange={handleFileChange} className="hidden" id="file-upload" />
                    <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 px-4 transition-all bg-primary/5 border-2 border-dashed border-primary/30 rounded-2xl cursor-pointer hover:bg-primary/10 hover:border-primary group-hover:scale-[1.01]">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Plus className="w-8 h-8 text-primary mb-2 animate-bounce" />
                        <p className="text-sm font-bold text-foreground">Drag & Drop or <span className="text-primary underline">Browse Files</span></p>
                        <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest">PDF, DOCX, IMG (MAX 10MB)</p>
                      </div>
                    </label>
                  </div>
                  
                  {/* File List */}
                  <AnimatePresence>
                    {files.length > 0 && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 space-y-2">
                        {files.map((file, i) => (
                          <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                                <Bookmark className="w-4 h-4 text-primary" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-foreground truncate max-w-[200px]">{file.name}</p>
                                <p className="text-[9px] text-slate-500 font-bold">{(file.size / 1024).toFixed(1)} KB</p>
                              </div>
                            </div>
                            <button type="button" onClick={() => removeFile(i)} className="p-1.5 hover:text-red-500 text-slate-400"><X className="w-4 h-4" /></button>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Progress Bar */}
              {submitting && (
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black text-primary uppercase tracking-widest">
                    <span>UPLOADING PROTOCOL...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${uploadProgress}%` }} className="h-full bg-primary shadow-[0_0_10px_var(--primary-glow)]" />
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} 
                  className="flex-1 py-4 rounded-2xl border border-slate-200 dark:border-white/10 text-xs font-black text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all uppercase tracking-widest">
                  Abort
                </button>
                <button type="submit" disabled={submitting} 
                  className="flex-[2] bg-primary hover:bg-primary/90 text-white py-4 rounded-2xl text-xs font-black shadow-2xl shadow-primary/30 active:scale-95 transition-all uppercase tracking-widest flex justify-center items-center gap-2">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      {editId ? 'UPDATE SESSION' : 'FINALIZE DEPLOYMENT'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------------------------- //
// STUDENT VIEW
// -------------------------------------------------------------------------------- //
function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [sortBy, setSortBy] = useState('due_date');
  const [loading, setLoading] = useState(true);
  const [previewFile, setPreviewFile] = useState(null);
  
  const load = async () => {
    try {
      const data = await api.getAssignments('student');
      setAssignments(data);
    } catch (err) { console.error('Failed to load assignments:', err); }
    setLoading(false);
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, []);

  const sorted = [...assignments].sort((a, b) => {
    if (sortBy === 'due_date') return new Date(a.due_date) - new Date(b.due_date);
    if (sortBy === 'priority') {
      const order = { High: 0, Medium: 1, Low: 2 };
      return order[a.priority] - order[b.priority];
    }
    return a.subject.localeCompare(b.subject);
  });

  const toggleComplete = (item) => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366F1', '#38BDF8', '#10B981', '#F59E0B']
    });
  };

  const getFullUrl = (url) => {
    if (!url) return '';
    const base = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${base}${url}`;
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Loader2 className="w-8 h-8 text-primary animate-spin" />
      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest animate-pulse">Syncing Assignment Vault...</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-foreground tracking-tight">Assignment Tracker</h2>
          <p className="text-sm font-medium text-slate-500 mt-1">{assignments.length} strategic missions assigned</p>
        </div>
        
        <div className="flex items-center gap-2 glass-panel rounded-2xl px-4 py-2.5 shadow-sm">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="text-sm bg-transparent outline-none text-slate-600 dark:text-slate-300 font-bold">
            <option value="due_date" className="text-gray-900 bg-white">Sort by Deadline</option>
            <option value="priority" className="text-gray-900 bg-white">Sort by Priority</option>
            <option value="subject" className="text-gray-900 bg-white">Sort by Subject</option>
          </select>
        </div>
      </div>

      <div className="space-y-4 stagger-children">
        {sorted.map(a => {
          const dueDate = new Date(a.due_date);
          const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
          const urgent = daysLeft <= 3 && daysLeft >= 0;
          const overdue = daysLeft < 0;

          return (
            <motion.div layout key={a._id} 
              className={`glass-panel rounded-[2rem] p-6 shadow-sm border-2 transition-all hover:shadow-xl group ${
              overdue ? 'border-red-500/20' : urgent ? 'border-amber-500/20' : 'border-slate-200/50 dark:border-white/5'
            }`}>
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <button onClick={() => toggleComplete(a)} 
                  className="mt-1 w-8 h-8 rounded-xl border-[3px] border-slate-200 dark:border-white/10 hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-center shrink-0 group-hover:scale-110 active:scale-90" />
                
                <div className="flex-1 min-w-0 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="text-xl font-black text-foreground">{a.title}</h4>
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                      a.priority === 'High' ? 'bg-red-500/10 text-red-500' : 
                      a.priority === 'Medium' ? 'bg-amber-500/10 text-amber-500' : 
                      'bg-emerald-500/10 text-emerald-500'
                    }`}>
                      {a.priority} Priority
                    </span>
                  </div>

                  {a.description && <p className="text-sm text-slate-500 font-medium leading-relaxed">{a.description}</p>}

                  {/* Attachments Section */}
                  {a.attachments?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {a.attachments.map((file, i) => (
                        <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 group/file transition-all hover:border-primary/50">
                          <FileText className="w-4 h-4 text-primary" />
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 truncate max-w-[120px]">{file.name}</span>
                          <div className="flex gap-1 ml-1">
                            <button onClick={() => setPreviewFile(file)} className="p-1 hover:text-primary transition-colors"><Eye className="w-3.5 h-3.5" /></button>
                            <a href={getFullUrl(file.url)} download={file.name} className="p-1 hover:text-primary transition-colors"><Download className="w-3.5 h-3.5" /></a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-[10px] font-black text-slate-400 pt-4 border-t border-slate-100 dark:border-white/5 uppercase tracking-widest">
                    <span className="flex items-center gap-2 text-primary bg-primary/5 px-2 py-1 rounded-md"><Bookmark className="w-3.5 h-3.5" />{a.subject}</span>
                    <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5" />{a.lecturer?.name || 'Faculty'}</span>
                    <span className={`flex items-center gap-2 ${overdue ? 'text-red-500' : urgent ? 'text-amber-500' : ''}`}>
                      <Calendar className="w-3.5 h-3.5" />
                      {overdue ? 'EXPIRED' : `${dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                    </span>
                    {(urgent || overdue) && (
                      <span className={`flex items-center gap-1.5 px-2 py-1 rounded-md ${overdue ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {overdue ? 'MISSION FAILED' : `${daysLeft} DAYS UNTIL HORIZON`}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}

        {assignments.length === 0 && (
          <div className="glass-panel border-dashed border-primary/20 rounded-[3rem] p-16 text-center">
            <div className="w-20 h-20 bg-primary/5 text-primary/20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-primary/10">
              <Sparkles className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-foreground mb-2 tracking-tight">No Active Missions</h3>
            <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto">Your tactical roadmap is clear. No assignments have been deployed for your sector yet.</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewFile && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-lg" onClick={() => setPreviewFile(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-background dark:bg-slate-900 rounded-[2.5rem] w-full max-w-5xl h-[85vh] overflow-hidden shadow-2xl border border-slate-200 dark:border-white/10 flex flex-col"
              onClick={e => e.stopPropagation()}>
              
              <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-foreground">{previewFile.name}</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{previewFile.fileType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <a href={getFullUrl(previewFile.url)} target="_blank" rel="noopener noreferrer" 
                    className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-primary transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                    <ExternalLink className="w-4 h-4" /> Full View
                  </a>
                  <button onClick={() => setPreviewFile(null)} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-foreground transition-all"><X className="w-6 h-6" /></button>
                </div>
              </div>

              <div className="flex-1 bg-slate-50 dark:bg-black/20 p-4">
                {previewFile.fileType.includes('image') ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <img src={getFullUrl(previewFile.url)} alt={previewFile.name} className="max-w-full max-h-full rounded-xl shadow-2xl border border-white/10" />
                  </div>
                ) : previewFile.fileType.includes('pdf') ? (
                  <iframe src={`${getFullUrl(previewFile.url)}#toolbar=0`} className="w-full h-full rounded-xl border border-slate-200 dark:border-white/5 shadow-inner" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-24 h-24 bg-primary/5 rounded-[2rem] flex items-center justify-center">
                      <Download className="w-10 h-10 text-primary animate-bounce" />
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-foreground mb-2">Preview Protocol Unavailable</h4>
                      <p className="text-sm text-slate-500 max-w-xs mx-auto">This file format requires local processing. Download the tactical material to view its content.</p>
                    </div>
                    <a href={getFullUrl(previewFile.url)} download={previewFile.name} 
                      className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-primary/20 active:scale-95 transition-all flex items-center gap-3 uppercase tracking-widest text-xs">
                      <Download className="w-5 h-5" /> Execute Download
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
