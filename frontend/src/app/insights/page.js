'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { 
  BrainCircuit, TrendingDown, TrendingUp, AlertTriangle, 
  Target, Sparkles, BookOpen, UserX, Lightbulb 
} from 'lucide-react';

export default function AIInsightsPage() {
  const { role, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate data loading
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  if (authLoading || loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  if (role !== 'teacher' && role !== 'lecturer') return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-red-100/50"><AlertTriangle className="w-10 h-10" /></div>
      <h2 className="text-2xl font-black text-gray-900 mb-2">Access Restricted</h2>
      <p className="text-gray-500 font-medium max-w-sm">You do not have permission to view AI Class Insights. This area is reserved for faculty.</p>
    </div>
  );

  // MOCK ANALYTICS DATA
  const completionRate = 85; 
  const performanceTrend = [
    { name: 'Assign 1', score: 85 },
    { name: 'Assign 2', score: 78 },
    { name: 'Assign 3', score: 65 },
    { name: 'Assign 4', score: 72 },
    { name: 'Assign 5', score: 88 },
  ];
  const atRiskStudents = [
    { id: 1, name: 'Rahul V.', reason: 'Missed 3 assignments', avatar: 'RV' },
    { id: 2, name: 'Anita K.', reason: 'Low assignment scores (avg 42%)', avatar: 'AK' },
    { id: 3, name: 'James W.', reason: 'Incomplete tasks & low attendance', avatar: 'JW' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500 opacity-20 animate-pulse" />
            <BrainCircuit className="w-6 h-6 text-indigo-600 relative z-10" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">AI Class Insights</h2>
            <p className="text-sm font-medium text-gray-500">Advanced analytics to identify learning gaps and track class progress.</p>
          </div>
        </div>
      </div>

      {/* Smart Teaching Suggestion - Highlighted Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 rounded-3xl p-6 shadow-lg shadow-indigo-500/20 relative overflow-hidden group"
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-700" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-14 h-14 bg-white/20 rounded-2xl backdrop-blur-md border border-white/30 flex items-center justify-center shrink-0 shadow-inner">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg mb-1 flex items-center gap-2">
              Smart Teaching Suggestion
            </h3>
            <p className="text-indigo-100 font-medium">
              Consider revising <strong className="text-white">Graph Algorithms</strong>. The data shows 55% of your class struggled with the latest related assignment, pulling the average score down to 65%.
            </p>
          </div>
          <button className="mt-4 sm:mt-0 ml-auto bg-white text-indigo-700 px-5 py-2.5 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 whitespace-nowrap">
            Schedule Review
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Metric Cards */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Completion Rate Chart */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
              <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2 w-full justify-start"><Target className="w-4 h-4 text-emerald-500" /> Assignment Completion</h3>
              <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Circle */}
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-100" />
                  {/* Progress Circle */}
                  <motion.circle 
                    cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="12" fill="transparent"
                    strokeLinecap="round"
                    className="text-emerald-500 drop-shadow-md"
                    strokeDasharray="251.2"
                    initial={{ strokeDashoffset: 251.2 }}
                    animate={{ strokeDashoffset: 251.2 - (251.2 * completionRate) / 100 }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-gray-900">{completionRate}%</span>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Completed</span>
                </div>
              </div>
              <div className="w-full flex justify-between text-sm font-medium mt-2">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-500 rounded-full" /> <span className="text-gray-600">Completed (85%)</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-100 rounded-full" /> <span className="text-gray-600">Pending (15%)</span></div>
              </div>
            </motion.div>

            {/* Topic Difficulty Analysis */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><BookOpen className="w-4 h-4 text-orange-500" /> Topic Difficulty Analysis</h3>
              <div className="flex-1 flex flex-col justify-center">
                <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 text-center relative overflow-hidden mb-4 group">
                  <TrendingDown className="absolute -right-4 -bottom-4 w-24 h-24 text-orange-500/10 group-hover:scale-110 transition-transform duration-500" />
                  <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-2">Most Difficult Topic</p>
                  <h4 className="text-2xl font-black text-orange-900 tracking-tight">Graph Algorithms</h4>
                </div>
                <p className="text-sm text-gray-600 font-medium leading-relaxed">
                  Only <strong className="text-gray-900">45%</strong> of students scored above average on the last assessment covering this topic. Extensive revision is highly recommended.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Performance Trend Chart */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-gray-900 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-indigo-500" /> Performance Trend</h3>
              <select className="bg-gray-50 border border-gray-200 text-gray-600 text-xs font-bold px-3 py-1.5 rounded-lg outline-none cursor-pointer hover:bg-gray-100 transition-colors">
                <option>Last 5 Assignments</option>
                <option>Midterms</option>
              </select>
            </div>
            
            <div className="h-48 flex items-end justify-between gap-2 px-2 pb-4 border-b border-gray-100 relative pt-6">
              {/* Y Axis Guides */}
              <div className="absolute inset-0 flex flex-col justify-between text-[10px] font-bold text-gray-300 pointer-events-none pb-4 z-0">
                <div className="border-b border-dashed border-gray-100 w-full relative"><span className="absolute -top-2 -left-6">100%</span></div>
                <div className="border-b border-dashed border-gray-100 w-full relative"><span className="absolute -top-2 -left-6">75%</span></div>
                <div className="border-b border-dashed border-gray-100 w-full relative"><span className="absolute -top-2 -left-6">50%</span></div>
              </div>

              {/* Bars */}
              {performanceTrend.map((item, i) => (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full z-10 group cursor-crosshair">
                  <motion.div 
                    initial={{ height: 0 }} animate={{ height: `${item.score}%` }} transition={{ duration: 0.8, delay: 0.5 + (i * 0.1) }}
                    className={`w-full max-w-[48px] rounded-t-xl transition-all relative ${item.score < 70 ? 'bg-amber-400 group-hover:bg-amber-500' : 'bg-indigo-500 group-hover:bg-indigo-600'}`}
                  >
                    {/* Tooltip */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                      Avg: {item.score}%
                    </div>
                  </motion.div>
                  <p className="text-[10px] font-bold text-gray-500 mt-2 truncate w-full text-center">{item.name}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Column: At Risk Students */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="bg-red-50/50 rounded-3xl p-6 shadow-sm border border-red-100 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-red-900 flex items-center gap-2 border-b border-red-200/50 pb-2"><UserX className="w-5 h-5 text-red-500" /> Students at Risk</h3>
              <p className="text-xs text-red-600 font-medium mt-1">Requires immediate attention</p>
            </div>
          </div>
          
          <div className="space-y-3 flex-1">
            {atRiskStudents.map((student, i) => (
              <motion.div whileHover={{ scale: 1.02 }} key={student.id} className="bg-white rounded-2xl p-4 shadow-sm border border-red-100 hover:border-red-300 transition-all cursor-pointer group">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white flex items-center justify-center font-bold text-sm shadow-md shrink-0">
                    {student.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 group-hover:text-red-600 transition-colors truncate">{student.name}</h4>
                    <p className="text-xs text-gray-500 font-medium mt-1 leading-snug">{student.reason}</p>
                  </div>
                </div>
                <button className="w-full mt-3 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 py-2 rounded-xl text-xs font-bold transition-colors">
                  View Profile
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
