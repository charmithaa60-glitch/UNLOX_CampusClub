'use client';
import { useState, useEffect } from 'react';
import { Save, Edit3, Mail, Building2, GraduationCap, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ProfilePage() {
  const { role, user } = useAuth();
  const [profile, setProfile] = useState({ name: '', department: '', semester: '', email: user?.email || '' });
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', department: '', semester: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetch(`${API}/profile`).then(r => r.json());
        setProfile(data);
        setForm(data);
      } catch { console.log('API unavailable'); }
      setLoading(false);
    }
    load();
  }, []);

  const handleSave = async () => {
    try {
      const res = await fetch(`${API}/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      setProfile(data);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch { console.log('API error'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  const initials = profile.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* Header gradient */}
        <div className="h-32 bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 relative">
          <div className="absolute -bottom-12 left-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-3xl font-bold ring-4 ring-white shadow-lg">
              {initials}
            </div>
          </div>
        </div>

        <div className="pt-16 px-6 pb-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{profile.name}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{profile.department} · {profile.semester}</p>
            </div>
            {!editing && (
              <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                <Edit3 className="w-4 h-4" /> Edit
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Info / Edit Form */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-5">Personal Information</h3>

        {saved && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium animate-fade-in">
            ✓ Profile updated successfully!
          </div>
        )}

        <div className="space-y-4">
          {/* Name */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
              <UserIcon className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Full Name</label>
              {editing ? (
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" />
              ) : (
                <p className="text-sm font-medium text-gray-900 mt-0.5">{profile.name}</p>
              )}
            </div>
          </div>

          {/* Department */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-purple-600" />
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Department</label>
              {editing ? (
                <input value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" />
              ) : (
                <p className="text-sm font-medium text-gray-900 mt-0.5">{profile.department}</p>
              )}
            </div>
          </div>

          {/* Semester (Students Only) */}
          {role !== 'teacher' && (
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Semester</label>
                {editing ? (
                  <input value={form.semester} onChange={e => setForm({...form, semester: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" />
                ) : (
                  <p className="text-sm font-medium text-gray-900 mt-0.5">{profile.semester || 'N/A'}</p>
                )}
              </div>
            </div>
          )}

          {/* Email */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Email</label>
              {editing ? (
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full mt-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-300 outline-none" />
              ) : (
                <p className="text-sm font-medium text-gray-900 mt-0.5">{profile.email}</p>
              )}
            </div>
          </div>

        </div>

        {editing && (
          <div className="flex gap-3 mt-6">
            <button onClick={() => { setEditing(false); setForm(profile); }} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button onClick={handleSave} className="flex-1 btn-primary py-2.5 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
