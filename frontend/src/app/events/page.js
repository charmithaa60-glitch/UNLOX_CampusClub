'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, X, CalendarDays, Clock, MapPin, Filter, Loader2, Sparkles, Target } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { motion, AnimatePresence } from 'framer-motion';

const emptyForm = { 
  title: '', 
  date: '', 
  time: '', 
  location: '', 
  description: '',
  target_semester: '',
  target_department: ''
};

export default function EventsPage() {
  const { role, user, loading: authLoading } = useAuth();
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [showUpcoming, setShowUpcoming] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const data = await api.getEvents(role);
      setEvents(data);
    } catch (err) { console.error('Failed to load events:', err); }
    setLoading(false);
  };

  useEffect(() => { 
    if (user) load(); 
  }, [user, role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await api.createEvent(form);
      setEvents(prev => [created, ...prev]);
      setShowModal(false);
      setForm(emptyForm);
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setEvents(prev => prev.filter(e => e._id !== id));
    } catch (err) { console.error('Delete failed:', err); }
  };

  const today = new Date(new Date().toDateString());
  const displayed = showUpcoming
    ? events.filter(e => new Date(e.date) >= today).sort((a, b) => new Date(a.date) - new Date(b.date))
    : [...events].sort((a, b) => new Date(b.date) - new Date(a.date));

  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-cyan-500 to-blue-600',
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-rose-500 to-pink-600',
    'from-violet-500 to-purple-600',
  ];

  if (loading || authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;
  if (!user) return <div className="p-8 text-center">Please login to view events.</div>;

  const isLecturer = role === 'teacher' || role === 'lecturer';

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Campus Events</h2>
            <p className="text-sm font-medium text-gray-500">
              {isLecturer ? 'Organize and publish events for students.' : 'Discover what is happening around campus.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowUpcoming(!showUpcoming)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${
              showUpcoming ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            {showUpcoming ? 'Showing Upcoming' : 'Show All'}
          </button>
          {isLecturer && (
            <button onClick={() => setShowModal(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add Event
            </button>
          )}
        </div>
      </div>

      {/* Event Cards */}
      {displayed.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-16 shadow-sm border border-dashed border-gray-200 text-center">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CalendarDays className="w-10 h-10 text-gray-200" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">No events found</h3>
          <p className="text-sm text-gray-500 max-w-xs mx-auto">There are no events matching your current filters or academic profile.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 stagger-children">
          {displayed.map((ev, i) => {
            const evDate = new Date(ev.date);
            const isPast = evDate < today;
            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={ev._id} 
                className={`bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 group ${isPast ? 'opacity-60 bg-gray-50/50' : ''}`}
              >
                <div className={`h-2 bg-gradient-to-r ${gradients[i % gradients.length]}`} />
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradients[i % gradients.length]} flex flex-col items-center justify-center text-white shrink-0 shadow-lg`}>
                        <span className="text-lg font-black leading-none">{evDate.getDate()}</span>
                        <span className="text-[10px] font-black uppercase leading-none mt-1">{evDate.toLocaleString('default', { month: 'short' })}</span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-black text-gray-900 text-lg leading-tight truncate pr-4">{ev.title}</h4>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-bold text-gray-500">
                          {ev.time && <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-indigo-500" />{ev.time}</span>}
                          {ev.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-rose-500" />{ev.location}</span>}
                        </div>
                      </div>
                    </div>
                    {isLecturer && (
                      <button onClick={() => handleDelete(ev._id)} className="p-2 rounded-xl bg-gray-50 text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {ev.description && (
                    <p className="text-sm font-medium text-gray-600 mt-4 line-clamp-2 leading-relaxed">{ev.description}</p>
                  )}
                  <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
                     <div className="flex gap-2">
                       {isLecturer && (
                         <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase rounded-lg border border-indigo-100/50">
                           Sem {ev.target_semester} · {ev.target_department}
                         </span>
                       )}
                       <span className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] font-black uppercase rounded-lg">
                         By Prof. {ev.lecturer?.name || 'Faculty'}
                       </span>
                     </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-[2.5rem] p-8 w-full max-w-xl shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-gray-900">Create Event</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-gray-50 text-gray-400 hover:bg-gray-100"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Event Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900" placeholder="e.g. Hackathon 2026" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Date</label>
                  <input type="date" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900" />
                </div>
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Time</label>
                  <input value={form.time} onChange={e => setForm({...form, time: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900" placeholder="e.g. 10:00 AM" />
                </div>
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Target Semester</label>
                  <select required value={form.target_semester} onChange={e => setForm({...form, target_semester: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900">
                    <option value="" className="text-gray-900 bg-white">Select Sem</option>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} className="text-gray-900 bg-white">{s}th Sem</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Target Dept</label>
                  <select required value={form.target_department} onChange={e => setForm({...form, target_department: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900">
                    <option value="" className="text-gray-900 bg-white">Select Dept</option>
                    {['AIML', 'CSE', 'ECE', 'ISE', 'MECH', 'CIVIL'].map(d => <option key={d} value={d} className="text-gray-900 bg-white">{d}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900" placeholder="e.g. Main Auditorium" />
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none font-medium text-gray-900" placeholder="Describe the event..." />
              </div>
              <div className="flex gap-4 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-sm font-black text-gray-500 hover:bg-gray-50 transition-colors uppercase tracking-widest">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl text-sm font-black shadow-xl shadow-indigo-600/20 active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-2">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Publish Event'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
