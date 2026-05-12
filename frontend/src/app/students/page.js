'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Users, Search, Filter, MoreVertical, Mail, TrendingUp, TrendingDown } from 'lucide-react';

// Mock data for hackathon demo
const mockStudents = [
  { id: 1, name: 'Emma Robinson', dept: 'Computer Science', completion: 92, attendance: 95, avatar: 'ER' },
  { id: 2, name: 'Michael Smith', dept: 'Information Tech', completion: 45, attendance: 60, avatar: 'MS' },
  { id: 3, name: 'Sarah Jenkins', dept: 'Data Science', completion: 88, attendance: 90, avatar: 'SJ' },
  { id: 4, name: 'David Lee', dept: 'Computer Science', completion: 100, attendance: 100, avatar: 'DL' },
  { id: 5, name: 'Priya Patel', dept: 'Software Eng', completion: 76, attendance: 82, avatar: 'PP' },
  { id: 6, name: 'James Wilson', dept: 'Cybersecurity', completion: 55, attendance: 70, avatar: 'JW' },
];

export default function StudentsPage() {
  const { role, loading: authLoading } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Simulate API fetch delay
    setTimeout(() => {
      setStudents(mockStudents);
      setLoading(false);
    }, 600);
  }, []);

  if (authLoading || loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  if (role !== 'teacher' && role !== 'lecturer') return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-red-100/50"><Users className="w-10 h-10" /></div>
      <h2 className="text-2xl font-black text-gray-900 mb-2">Access Restricted</h2>
      <p className="text-gray-500 font-medium max-w-sm">You do not have permission to view the Student Management portal. This area is reserved for faculty.</p>
    </div>
  );

  const filtered = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.dept.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <Users className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Student Directory</h2>
            <p className="text-sm font-medium text-gray-500">Monitor academic performance across all your registered courses.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search students..." 
              className="pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64 transition-all"
            />
          </div>
          <button className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 font-bold">
                <th className="p-4 pl-6">Student Name</th>
                <th className="p-4">Department</th>
                <th className="p-4">Completion Target</th>
                <th className="p-4">Attendance</th>
                <th className="p-4 text-right pr-6">Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                        {s.avatar}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{s.name}</p>
                        <p className="text-xs text-gray-500 font-medium">ID: 1002{s.id}84</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-bold border border-gray-200/50">
                      {s.dept}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="w-full max-w-[140px]">
                      <div className="flex justify-between items-end mb-1">
                         <span className={`text-xs font-bold ${s.completion < 60 ? 'text-red-600' : 'text-gray-700'}`}>{s.completion}%</span>
                         {s.completion < 60 && <TrendingDown className="w-3 h-3 text-red-500" />}
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${s.completion >= 80 ? 'bg-emerald-500' : s.completion >= 60 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${s.completion}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="w-full max-w-[140px]">
                      <div className="flex justify-between items-end mb-1">
                         <span className={`text-xs font-bold ${s.attendance < 75 ? 'text-amber-600' : 'text-gray-700'}`}>{s.attendance}%</span>
                         {s.attendance >= 90 && <TrendingUp className="w-3 h-3 text-emerald-500" />}
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${s.attendance >= 85 ? 'bg-indigo-500' : s.attendance >= 75 ? 'bg-amber-400' : 'bg-amber-600'}`} style={{ width: `${s.attendance}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 bg-white border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600 rounded-lg shadow-sm transition-all"><Mail className="w-4 h-4" /></button>
                      <button className="p-2 bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 rounded-lg shadow-sm transition-all"><MoreVertical className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                   <td colSpan={5} className="p-8 text-center text-gray-500 font-medium">No students match your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
