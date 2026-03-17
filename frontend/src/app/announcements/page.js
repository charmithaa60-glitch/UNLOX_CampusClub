'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Megaphone, Plus, Trash2, Clock, Send, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AnnouncementsPage() {
  const { role, loading: authLoading } = useAuth();
  const [announcements, setAnnouncements] = useState([
    { id: 1, title: 'Final Exam Schedule Updated', content: 'CS201 final exam has been moved to Thursday at 10 AM. Please ensure you are logged into the portal 15 minutes before the exam begins.', date: 'Today, 9:00 AM', priority: 'High Priority' },
    { id: 2, title: 'Extra Credit Opportunity', content: 'Attend the guest lecture tomorrow with Dr. Williams for 5% extra credit on your lowest quiz score.', date: 'Yesterday', priority: 'Low Priority' }
  ]);
  const [isDrafting, setIsDrafting] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', priority: 'Medium Priority' });

  if (authLoading) return null;

  if (role !== 'teacher') return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6 border border-red-100"><ShieldAlert className="w-10 h-10" /></div>
      <h2 className="text-2xl font-black text-gray-900 mb-2">Access Restricted</h2>
      <p className="text-gray-500 font-medium max-w-sm">Only teachers have broadcast privileges for the campus announcement system.</p>
    </div>
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return;
    setAnnouncements([{ ...form, id: Date.now(), date: 'Just now' }, ...announcements]);
    setForm({ title: '', content: '', priority: 'Medium Priority' });
    setIsDrafting(false);
  };

  const handleDelete = (id) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Announcements</h2>
            <p className="text-sm font-medium text-gray-500">Broadcast important updates to your students.</p>
          </div>
        </div>
        <button onClick={() => setIsDrafting(!isDrafting)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2">
          {isDrafting ? 'Cancel' : <><Plus className="w-4 h-4" /> New Announcement</>}
        </button>
      </div>

      <AnimatePresence>
        {isDrafting && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-indigo-100 mb-6 space-y-4 relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10" />
              <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-4"><Send className="w-4 h-4 text-indigo-500"/> Draft Broadcast</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Announcement Title" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold transition-all" />
                </div>
                <div>
                  <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-gray-700 transition-all appearance-none">
                    <option>High Priority</option>
                    <option>Medium Priority</option>
                    <option>Low Priority</option>
                  </select>
                </div>
              </div>
              
              <textarea required value={form.content} onChange={e => setForm({...form, content: e.target.value})} rows={4} placeholder="Type your message here..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium transition-all resize-none" />
              
              <div className="flex justify-end mt-2">
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2 tracking-wide"><Send className="w-4 h-4"/> Publish Now</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest pl-2">Recent Broadcasts</h3>
        {announcements.map((a, i) => (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={a.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-start gap-4 group hover:shadow-md transition-all">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${a.priority.includes('High') ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-500'}`}>
              <Megaphone className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-2">
                <div>
                    <h4 className="font-bold text-gray-900 text-lg tracking-tight">{a.title}</h4>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${a.priority.includes('High') ? 'bg-red-100 text-red-700' : a.priority.includes('Medium') ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {a.priority}
                    </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400"><Clock className="w-3.5 h-3.5" />{a.date}</span>
                  <button onClick={() => handleDelete(a.id)} className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <p className="text-sm font-medium text-gray-600 mt-2 leading-relaxed">{a.content}</p>
            </div>
          </motion.div>
        ))}
        {announcements.length === 0 && (
          <div className="bg-gray-50 border border-gray-100 rounded-3xl p-8 text-center mt-6">
            <p className="text-sm font-medium text-gray-500">No active announcements.</p>
          </div>
        )}
      </div>
    </div>
  );
}
