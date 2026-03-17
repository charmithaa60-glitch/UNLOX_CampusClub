'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, X, CalendarDays, Clock, MapPin, Filter } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const API = 'http://localhost:5000/api';
const emptyForm = { name: '', date: '', time: '', location: '', description: '' };

export default function EventsPage() {
  const { role, loading: authLoading } = useAuth();
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [showUpcoming, setShowUpcoming] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await fetch(`${API}/events`).then(r => r.json());
      setEvents(data);
    } catch { console.log('API unavailable'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const created = await res.json();
      setEvents(prev => [...prev, created]);
    } catch { console.log('API error'); }
    setShowModal(false);
    setForm(emptyForm);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API}/events/${id}`, { method: 'DELETE' });
      setEvents(prev => prev.filter(e => e.id !== id));
    } catch { console.log('API error'); }
  };

  const today = new Date(new Date().toDateString());
  const displayed = showUpcoming
    ? events.filter(e => new Date(e.date) >= today).sort((a, b) => new Date(a.date) - new Date(b.date))
    : [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-cyan-500 to-blue-600',
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-rose-500 to-pink-600',
    'from-violet-500 to-purple-600',
  ];

  if (loading || authLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Campus Events</h2>
          <p className="text-sm text-gray-500">{displayed.length} events</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowUpcoming(!showUpcoming)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
              showUpcoming ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            {showUpcoming ? 'Showing Upcoming' : 'Show Upcoming'}
          </button>
          {role === 'teacher' && (
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Event
            </button>
          )}
        </div>
      </div>

      {/* Event Cards */}
      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-sm text-center">
          <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No events to show</p>
          <p className="text-sm text-gray-400 mt-1">Add your first campus event</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
          {displayed.map((ev, i) => {
            const evDate = new Date(ev.date);
            const isPast = evDate < today;
            return (
              <div key={ev.id} className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5 group ${isPast ? 'opacity-60' : ''}`}>
                {/* Top gradient stripe */}
                <div className={`h-1.5 bg-gradient-to-r ${gradients[i % gradients.length]}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradients[i % gradients.length]} flex flex-col items-center justify-center text-white shrink-0`}>
                        <span className="text-sm font-bold leading-none">{evDate.getDate()}</span>
                        <span className="text-[10px] leading-none mt-0.5">{evDate.toLocaleString('default', { month: 'short' })}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{ev.name}</h4>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                          {ev.time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{ev.time}</span>}
                          {ev.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{ev.location}</span>}
                        </div>
                      </div>
                    </div>
                    {role === 'teacher' && (
                      <button onClick={() => handleDelete(ev.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {ev.description && (
                    <p className="text-sm text-gray-500 mt-3 line-clamp-2">{ev.description}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Add Event</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Event Name</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" placeholder="e.g. Tech Fest 2026" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Date</label>
                  <input type="date" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Time</label>
                  <input value={form.time} onChange={e => setForm({...form, time: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" placeholder="e.g. 10:00 AM" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" placeholder="e.g. Main Auditorium" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none resize-none" placeholder="Describe the event..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 btn-primary py-2.5">Add Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
