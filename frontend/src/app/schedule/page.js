'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X, MapPin, User as UserIcon } from 'lucide-react';

const API = 'http://localhost:5000/api';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];
const COLORS = ['#6366F1','#EC4899','#F59E0B','#10B981','#3B82F6','#8B5CF6','#EF4444','#14B8A6'];

const emptyForm = { subject: '', day: 'Monday', time_start: '09:00', time_end: '10:30', location: '', professor: '', color: '#6366F1' };

export default function SchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await fetch(`${API}/schedules`).then(r => r.json());
      setSchedules(data);
    } catch { console.log('API unavailable'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        const res = await fetch(`${API}/schedules/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        const updated = await res.json();
        setSchedules(prev => prev.map(s => s.id === editId ? updated : s));
      } else {
        const res = await fetch(`${API}/schedules`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        const created = await res.json();
        setSchedules(prev => [...prev, created]);
      }
    } catch { console.log('API error'); }
    setShowModal(false);
    setForm(emptyForm);
    setEditId(null);
  };

  const handleEdit = (item) => {
    setForm({ subject: item.subject, day: item.day, time_start: item.time_start, time_end: item.time_end, location: item.location, professor: item.professor, color: item.color || '#6366F1' });
    setEditId(item.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API}/schedules/${id}`, { method: 'DELETE' });
      setSchedules(prev => prev.filter(s => s.id !== id));
    } catch { console.log('API error'); }
  };

  const getClassesForSlot = (day, hour) => {
    return schedules.filter(s => {
      const start = parseInt(s.time_start?.split(':')[0]);
      const end = parseInt(s.time_end?.split(':')[0]);
      const h = parseInt(hour.split(':')[0]);
      return s.day === day && h >= start && h < end;
    });
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Weekly Timetable</h2>
          <p className="text-sm text-gray-500">{schedules.length} classes scheduled</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setEditId(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Class
        </button>
      </div>

      {/* Timetable Grid */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="p-3 text-xs font-semibold text-gray-400 uppercase tracking-wider w-20 text-left">Time</th>
                {DAYS.map(day => (
                  <th key={day} className="p-3 text-xs font-semibold text-gray-600 uppercase tracking-wider text-center">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map(hour => (
                <tr key={hour} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="p-3 text-xs text-gray-400 font-medium align-top">{hour}</td>
                  {DAYS.map(day => {
                    const classes = getClassesForSlot(day, hour);
                    return (
                      <td key={day} className="p-1.5 align-top min-h-[60px]">
                        {classes.map(cls => (
                          <div
                            key={cls.id}
                            className="rounded-xl p-2.5 mb-1 text-white text-xs group relative cursor-pointer transition-all hover:scale-[1.02] hover:shadow-md"
                            style={{ background: cls.color || '#6366F1' }}
                          >
                            <p className="font-semibold truncate">{cls.subject}</p>
                            <div className="flex items-center gap-1 mt-0.5 opacity-90">
                              <MapPin className="w-3 h-3" />{cls.location}
                            </div>
                            <div className="absolute top-1 right-1 hidden group-hover:flex gap-0.5">
                              <button onClick={() => handleEdit(cls)} className="p-1 rounded bg-white/20 hover:bg-white/40"><Edit3 className="w-3 h-3" /></button>
                              <button onClick={() => handleDelete(cls.id)} className="p-1 rounded bg-white/20 hover:bg-white/40"><Trash2 className="w-3 h-3" /></button>
                            </div>
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{editId ? 'Edit Class' : 'Add Class'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Subject</label>
                <input required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none" placeholder="e.g. Data Structures" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Day</label>
                  <select value={form.day} onChange={e => setForm({...form, day: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none">
                    {DAYS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Color</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {COLORS.map(c => (
                      <button key={c} type="button" onClick={() => setForm({...form, color: c})} className={`w-7 h-7 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-indigo-400 scale-110' : 'hover:scale-110'}`} style={{ background: c }} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Start Time</label>
                  <input type="time" required value={form.time_start} onChange={e => setForm({...form, time_start: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">End Time</label>
                  <input type="time" required value={form.time_end} onChange={e => setForm({...form, time_end: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" placeholder="e.g. Room 301" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Professor</label>
                <input value={form.professor} onChange={e => setForm({...form, professor: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" placeholder="e.g. Dr. Smith" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 btn-primary py-2.5">{editId ? 'Update' : 'Add Class'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
