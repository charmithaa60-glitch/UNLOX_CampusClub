'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Megaphone, Plus, Trash2, Clock, Send, ShieldAlert, Loader2, Target, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/services/api';

export default function AnnouncementsPage() {
  const { role, loading: authLoading, user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [isDrafting, setIsDrafting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({ 
    title: '', 
    content: '', 
    priority: 'Medium', 
    target_semester: '', 
    target_department: '' 
  });

  const load = async () => {
    try {
      const data = await api.getAnnouncements(role);
      setAnnouncements(data);
    } catch (err) { console.error('Failed to load announcements:', err); }
    setLoading(false);
  };

  useEffect(() => { 
    if (user) load(); 
  }, [user, role]);

  if (authLoading || loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  if (!user) return <div className="p-8 text-center">Please login to view announcements.</div>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content || !form.target_semester || !form.target_department) {
      return alert("Please fill in all fields.");
    }
    setSubmitting(true);
    try {
      const created = await api.createAnnouncement(form);
      setAnnouncements([created, ...announcements]);
      setForm({ title: '', content: '', priority: 'Medium', target_semester: '', target_department: '' });
      setIsDrafting(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/announcements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setAnnouncements(prev => prev.filter(a => a._id !== id));
    } catch (err) { console.error('Delete failed:', err); }
  };

  const isLecturer = role === 'teacher' || role === 'lecturer';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Announcements</h2>
            <p className="text-sm font-medium text-gray-500">
              {isLecturer ? 'Broadcast important updates to your students.' : 'Stay updated with the latest campus news.'}
            </p>
          </div>
        </div>
        {isLecturer && (
          <button onClick={() => setIsDrafting(!isDrafting)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2">
            {isDrafting ? 'Cancel' : <><Plus className="w-4 h-4" /> New Announcement</>}
          </button>
        )}
      </div>

      <AnimatePresence>
        {isDrafting && isLecturer && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-indigo-100 mb-6 space-y-4 relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10" />
              <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-4"><Send className="w-4 h-4 text-indigo-500"/> Draft Broadcast</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Announcement Title</label>
                  <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Announcement Title" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold transition-all text-gray-900" />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Priority Level</label>
                  <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-gray-900 transition-all">
                    <option value="High" className="text-gray-900">High Priority</option>
                    <option value="Medium" className="text-gray-900">Medium Priority</option>
                    <option value="Low" className="text-gray-900">Low Priority</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Target Semester</label>
                  <select required value={form.target_semester} onChange={e => setForm({...form, target_semester: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-gray-900 transition-all">
                    <option value="" className="text-gray-900">Select Semester</option>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} className="text-gray-900">{s}th Sem</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Target Department</label>
                  <select required value={form.target_department} onChange={e => setForm({...form, target_department: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-gray-900 transition-all">
                    <option value="" className="text-gray-900">Select Dept</option>
                    {['AIML', 'CSE', 'ECE', 'ISE', 'MECH', 'CIVIL'].map(d => <option key={d} value={d} className="text-gray-900">{d}</option>)}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Broadcast Message</label>
                <textarea required value={form.content} onChange={e => setForm({...form, content: e.target.value})} rows={4} placeholder="Type your message here..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium transition-all resize-none text-gray-900" />
              </div>
              
              <div className="flex justify-end mt-2">
                <button type="submit" disabled={submitting} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2 tracking-wide">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4"/> Publish Now</>}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest pl-2">
          {isLecturer ? 'Your Broadcasts' : 'Recent Announcements'}
        </h3>
        {announcements.map((a, i) => (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={a._id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-start gap-4 group hover:shadow-md transition-all">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${a.priority === 'High' ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-500'}`}>
              <Megaphone className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-2">
                <div>
                    <h4 className="font-bold text-gray-900 text-lg tracking-tight">{a.title}</h4>
                    <div className="flex gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${a.priority === 'High' ? 'bg-red-100 text-red-700' : a.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {a.priority} Priority
                      </span>
                      {isLecturer && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase border border-indigo-100/50">
                          {a.target_department} - Sem {a.target_semester}
                        </span>
                      )}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400"><Clock className="w-3.5 h-3.5" />{new Date(a.createdAt).toLocaleDateString()}</span>
                  {isLecturer && (
                    <button onClick={() => handleDelete(a._id)} className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                  )}
                </div>
              </div>
              <p className="text-sm font-medium text-gray-600 mt-2 leading-relaxed">{a.content}</p>
              {!isLecturer && (
                <p className="text-[10px] font-bold text-slate-400 mt-3 uppercase tracking-widest">Posted by Prof. {a.lecturer?.name || 'Faculty'}</p>
              )}
            </div>
          </motion.div>
        ))}
        {announcements.length === 0 && (
          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-3xl p-12 text-center mt-6">
            <Megaphone className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-sm font-medium text-gray-500">No active announcements for your department/semester.</p>
          </div>
        )}
      </div>
    </div>
  );
}
