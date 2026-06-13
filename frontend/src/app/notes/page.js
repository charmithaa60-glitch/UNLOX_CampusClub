'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FileText, Plus, Trash2, Download, Search, Filter, Loader2, Book, ExternalLink, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/services/api';

const emptyForm = { 
  title: '', 
  subject: '', 
  description: '', 
  fileUrl: '', 
  target_semester: '', 
  target_department: '' 
};

export default function NotesPage() {
  const { role, user, loading: authLoading } = useAuth();
  const [notes, setNotes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const data = await api.getNotes(role);
      setNotes(data);
    } catch (err) { console.error('Failed to load notes:', err); }
    setLoading(false);
  };

  useEffect(() => { 
    if (user) load(); 
  }, [user, role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await api.createNote(form);
      setNotes(prev => [created, ...prev]);
      setShowModal(false);
      setForm(emptyForm);
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/notes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setNotes(prev => prev.filter(n => n._id !== id));
    } catch (err) { console.error('Delete failed:', err); }
  };

  const filtered = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.subject.toLowerCase().includes(search.toLowerCase())
  );

  if (loading || authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  if (!user) return <div className="p-8 text-center">Please login to view study materials.</div>;

  const isLecturer = role === 'teacher' || role === 'lecturer';

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Book className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Study Materials</h2>
            <p className="text-sm font-medium text-gray-500">
              {isLecturer ? 'Upload and share academic notes with your students.' : 'Access high-quality lecture notes and resources.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search subjects or titles..."
              className="pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium w-64"
            />
          </div>
          {isLecturer && (
            <button onClick={() => setShowModal(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2">
              <Plus className="w-5 h-5" /> Upload Notes
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((note, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            key={note._id} 
            className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-[80px] -z-0 transition-transform group-hover:scale-110" />
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600">
                  <FileText className="w-6 h-6" />
                </div>
                {isLecturer && (
                  <button onClick={() => handleDelete(note._id)} className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <h4 className="font-black text-gray-900 text-lg mb-1 leading-tight">{note.title}</h4>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3">{note.subject}</p>
              
              <p className="text-sm font-medium text-gray-500 mb-6 line-clamp-2 leading-relaxed">
                {note.description || 'Comprehensive lecture notes and study material for ' + note.subject}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Faculty</span>
                  <span className="text-xs font-black text-gray-700">Prof. {note.lecturer?.name || 'Faculty'}</span>
                </div>
                <a 
                  href={note.fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-xs font-black hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" /> Access
                </a>
              </div>
              
              {isLecturer && (
                <div className="mt-4 pt-4 border-t border-gray-50 flex gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-500 text-[9px] font-black uppercase border border-slate-100">
                    Sem {note.target_semester} · {note.target_department}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <FileText className="w-10 h-10 text-gray-200" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">No notes found</h3>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">Either no notes have been uploaded for your profile yet, or your search query returned no results.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md" onClick={() => setShowModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-[2.5rem] p-8 w-full max-w-xl shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black text-gray-900">Upload Study Material</h3>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-gray-50 text-gray-400 hover:bg-gray-100 transition-colors"><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Note Title</label>
                  <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold" placeholder="e.g. Unit 1: Introduction to AI" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Subject</label>
                    <input required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold" placeholder="e.g. Artificial Intelligence" />
                  </div>
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Target Semester</label>
                    <select required value={form.target_semester} onChange={e => setForm({...form, target_semester: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold">
                      <option value="">Select Sem</option>
                      {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}th Sem</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Target Dept</label>
                    <select required value={form.target_department} onChange={e => setForm({...form, target_department: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold">
                      <option value="">Select Dept</option>
                      {['AIML', 'CSE', 'ECE', 'ISE', 'MECH', 'CIVIL'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">File URL / Link</label>
                    <input required value={form.fileUrl} onChange={e => setForm({...form, fileUrl: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold" placeholder="Link to PDF/Drive" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Description</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none font-medium" placeholder="What covers this note?" />
                </div>
                <div className="flex gap-4 pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-sm font-black text-gray-500 hover:bg-gray-50 transition-colors uppercase tracking-widest">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl text-sm font-black shadow-xl shadow-indigo-600/20 active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-2">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Upload Material'}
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
