'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Sparkles, CheckCircle, Send, User, BookOpen, Layers, Target, Activity } from 'lucide-react';
import confetti from 'canvas-confetti';
import GlassCard from '@/components/GlassCard';

const students = [
  { name: 'Priya Sharma', usn: '4SO22AI001' },
  { name: 'Rahul Verma', usn: '4SO22AI002' },
  { name: 'Ananya Nair', usn: '4SO22AI003' },
  { name: 'Kiran Patil', usn: '4SO22AI004' },
  { name: 'Sneha Reddy', usn: '4SO22AI005' },
];

const assignments = ['Binary Tree Implementation', 'React Dashboard Project', 'SQL Schema Design'];

const rubrics = [
  { label: 'Correctness', max: 10 },
  { label: 'Code Quality', max: 10 },
  { label: 'Explanation', max: 10 },
];

const gradeFromScore = (s, max) => {
  const p = s / max;
  if (p >= 0.9) return 'A+'; if (p >= 0.8) return 'A'; if (p >= 0.7) return 'B+';
  if (p >= 0.6) return 'B'; if (p >= 0.5) return 'C'; return 'F';
};

const aiFeedbacks = [
  'Good work overall! The logic is sound but edge cases need handling.',
  'Excellent implementation! Code is clean and well-commented.',
  'Needs improvement on time complexity. Review sorting algorithms.',
  'The explanation is clear but the code has minor bugs. Please review.',
  'Outstanding submission! Ready for production-level work.',
];

export default function EvaluatePage() {
  const [selectedStudent, setSelectedStudent] = useState(students[0]);
  const [selectedAssignment, setSelectedAssignment] = useState(assignments[0]);
  const [scores, setScores] = useState([7, 6, 8]);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState({});
  const [aiLoading, setAiLoading] = useState(false);

  const totalScore = scores.reduce((a, b) => a + b, 0);
  const totalMax = rubrics.reduce((a, r) => a + r.max, 0);
  const grade = gradeFromScore(totalScore, totalMax);
  const key = `${selectedStudent.usn}_${selectedAssignment}`;

  const handleSubmit = () => {
    setSubmitted(prev => ({ ...prev, [key]: { scores, grade, feedback, totalScore, totalMax } }));
    confetti({ 
      particleCount: 150, 
      spread: 100, 
      origin: { y: 0.6 }, 
      colors: ['#6366f1', '#a855f7', '#ec4899', '#ffffff'],
      shapes: ['circle', 'square'],
      scalar: 1.2
    });
  };

  const suggestFeedback = async () => {
    setAiLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setFeedback(aiFeedbacks[Math.floor(Math.random() * aiFeedbacks.length)]);
    setAiLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-[2.5rem] p-10 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 50%, #6366F1 100%)' }}
      >
        <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        <div className="flex items-center gap-3 mb-4">
          <FlaskConical className="w-6 h-6 text-indigo-300" />
          <span className="text-indigo-300 text-[10px] font-black uppercase tracking-[0.2em]">Neural Evaluation Engine</span>
        </div>
        <h1 className="text-4xl font-black tracking-tighter">Grading Terminal</h1>
        <p className="text-indigo-100/70 text-lg font-medium mt-2">Evaluate student submissions with AI-powered diagnostics and holographic rubrics.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Student Selector */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Cadet List</h3>
          <div className="space-y-2">
            {students.map(s => {
              const done = assignments.some(a => submitted[`${s.usn}_${a}`]);
              const isActive = selectedStudent.usn === s.usn;
              return (
                <motion.button 
                  key={s.usn} 
                  whileHover={{ x: 5 }} 
                  onClick={() => setSelectedStudent(s)}
                  className={`w-full group relative flex items-center gap-4 px-5 py-4 rounded-2xl transition-all border ${
                    isActive 
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-600/20' 
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm transition-colors ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white/5 text-indigo-400 group-hover:bg-indigo-500/20'
                  }`}>
                    {s.name[0]}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="font-bold text-sm truncate">{s.name}</p>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${isActive ? 'text-indigo-200' : 'text-slate-600'}`}>{s.usn}</p>
                  </div>
                  {done && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Evaluation Console */}
        <div className="lg:col-span-3 space-y-6">
          {/* Work Context */}
          <GlassCard className="p-6">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-indigo-400">
                      <Layers className="w-6 h-6" />
                   </div>
                   <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Submission</label>
                      <select 
                        value={selectedAssignment} onChange={e => setSelectedAssignment(e.target.value)}
                        className="block w-full bg-transparent border-none p-0 text-lg font-black text-white focus:ring-0 cursor-pointer hover:text-indigo-400 transition-colors"
                      >
                        {assignments.map(a => <option key={a} className="bg-[#0F172A]">{a}</option>)}
                      </select>
                   </div>
                </div>
                <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/5 border border-white/5">
                   <User className="w-4 h-4 text-slate-500" />
                   <span className="text-sm font-black text-white">{selectedStudent.name}</span>
                </div>
             </div>
          </GlassCard>

          {/* Holographic Rubrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <GlassCard className="p-8">
              <h3 className="font-black text-white text-base mb-8 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" /> Scoring Rubric
              </h3>
              <div className="space-y-8">
                {rubrics.map((r, i) => (
                  <div key={r.label} className="group">
                    <div className="flex justify-between items-end mb-3">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{r.label}</span>
                      <motion.span key={scores[i]} initial={{ scale: 1.5, color: '#818cf8' }} animate={{ scale: 1, color: '#fff' }}
                        className="text-lg font-black text-white">{scores[i]}<span className="text-xs text-slate-600 font-bold ml-1">/{r.max}</span></motion.span>
                    </div>
                    <div className="relative h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} animate={{ width: `${(scores[i]/r.max)*100}%` }}
                        className="absolute inset-y-0 left-0 bg-indigo-500 rounded-full group-hover:bg-indigo-400 transition-colors"
                        style={{ boxShadow: '0 0 12px rgba(99,102,241,0.4)' }}
                      />
                      <input 
                        type="range" min={0} max={r.max} value={scores[i]}
                        onChange={e => setScores(prev => { const n=[...prev]; n[i]=+e.target.value; return n; })}
                        className="absolute inset-0 w-full opacity-0 cursor-pointer z-10" 
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Final Grade Indicator */}
              <div className="mt-12 p-6 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 flex items-center justify-between">
                 <div>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Cumulative Index</p>
                    <p className="text-4xl font-black text-white tracking-tighter">{totalScore}<span className="text-lg text-slate-600">/{totalMax}</span></p>
                 </div>
                 <motion.div 
                   key={grade} initial={{ scale: 0.8, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}
                   className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-3xl font-black text-white shadow-2xl
                    ${grade.includes('A') ? 'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-emerald-500/20' :
                      grade.includes('B') ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-indigo-500/20' :
                      grade === 'C' ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/20' :
                      'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/20'}`}
                 >
                    {grade}
                 </motion.div>
              </div>
            </GlassCard>

            <div className="space-y-6">
              {/* Feedback Terminal */}
              <GlassCard className="p-8 h-full flex flex-col" neon>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-black text-white text-base flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" /> AI Feedback
                  </h3>
                  <button 
                    onClick={suggestFeedback} 
                    disabled={aiLoading}
                    className="p-2 rounded-xl bg-white/5 hover:bg-indigo-500/20 text-indigo-400 transition-all border border-white/5"
                  >
                    {aiLoading ? <Activity className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  </button>
                </div>
                
                <div className="flex-1 space-y-4">
                  <textarea 
                    value={feedback} onChange={e => setFeedback(e.target.value)}
                    rows={6} placeholder="Input tactical feedback for the student..."
                    className="w-full bg-[#0F172A]/60 border border-white/10 rounded-[2rem] p-6 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition-all resize-none shadow-inner" 
                  />
                  
                  <button 
                    onClick={handleSubmit}
                    className="btn-glow w-full py-5 flex items-center justify-center gap-3 group"
                  >
                    <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    SUBMIT EVALUATION
                  </button>
                  
                  <AnimatePresence>
                    {submitted[key] && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black text-center tracking-widest uppercase">
                        Protocol Complete: Grade Deployed
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </GlassCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
