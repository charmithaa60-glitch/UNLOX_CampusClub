'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Loader2, ArrowRight, GraduationCap, User, Shield, Lock, BookOpen, Hash } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    semester: '',
    department: '',
    employeeId: '',
  });
  
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const { signup } = useAuth();
  const router = useRouter();

  const handleSignup = async (e) => {
    e?.preventDefault();
    const { name, email, password, role, semester, department } = formData;
    
    if (!name || !email || !password || !role) {
      return setError("Please fill in basic fields and select a role.");
    }

    if (role === 'student' && (!semester || !department)) {
      return setError("Semester and Department are required for students.");
    }
    
    setError(null);
    setSubmitting(true);
    try {
      const { error: signUpError } = await signup(formData);
      if (signUpError) {
        setError(signUpError || "Account creation failed. Please try again.");
        return;
      }
      
      router.push(role === 'lecturer' ? '/teacher-dashboard' : '/student-dashboard');
    } catch (err) {
      setError(err.message || "Account creation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const departments = ['AIML', 'CSE', 'ECE', 'ISE', 'MECH', 'CIVIL'];
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <div className="min-h-screen flex bg-[#0B1120] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />

      {/* Form Container */}
      <div className="w-full flex items-center justify-center p-6 relative z-10 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-xl"
        >
          <div className="glass-card p-8 sm:p-10 border border-white/10 shadow-2xl bg-white/5 backdrop-blur-xl rounded-[2.5rem]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-black text-white">Join UNLOX CampusClub</h1>
            </div>

            <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
            <p className="text-gray-400 font-medium mb-8 text-sm">Join the AI-powered academic ecosystem.</p>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="w-full bg-red-500/10 text-red-400 text-sm font-bold p-4 rounded-2xl mb-6 text-center border border-red-500/20 overflow-hidden">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input 
                    type="text" required placeholder="Full Name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input 
                    type="email" required placeholder="University Email"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input 
                  type="password" required placeholder="Password (min. 6 chars)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>

              {/* Role Toggle */}
              <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                <button 
                  type="button" onClick={() => setFormData({...formData, role: 'student'})}
                  className={`flex-1 py-2 rounded-lg font-bold transition-all text-sm ${formData.role === 'student' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  Student
                </button>
                <button 
                  type="button" onClick={() => setFormData({...formData, role: 'lecturer'})}
                  className={`flex-1 py-2 rounded-lg font-bold transition-all text-sm ${formData.role === 'lecturer' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  Lecturer
                </button>
              </div>

              {/* Dynamic Fields */}
              <AnimatePresence mode="wait">
                {formData.role === 'student' ? (
                  <motion.div key="student-fields" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <select 
                        required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 appearance-none outline-none"
                        value={formData.semester} onChange={e => setFormData({...formData, semester: e.target.value})}
                      >
                        <option value="" className="bg-[#0B1120]">Semester</option>
                        {semesters.map(s => <option key={s} value={s} className="bg-[#0B1120]">{s}th Sem</option>)}
                      </select>
                    </div>
                    <div className="relative">
                      <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <select 
                        required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 appearance-none outline-none"
                        value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}
                      >
                        <option value="" className="bg-[#0B1120]">Department</option>
                        {departments.map(d => <option key={d} value={d} className="bg-[#0B1120]">{d}</option>)}
                      </select>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="lecturer-fields" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <select 
                        required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 appearance-none outline-none"
                        value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}
                      >
                        <option value="" className="bg-[#0B1120]">Department</option>
                        {departments.map(d => <option key={d} value={d} className="bg-[#0B1120]">{d}</option>)}
                      </select>
                    </div>
                    <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input 
                        type="text" placeholder="Employee ID"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                        value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                type="submit" disabled={submitting}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-70 text-white rounded-xl py-4 font-bold transition-all shadow-xl shadow-indigo-600/20 active:scale-[0.98] flex justify-center items-center gap-2 mt-4"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create AI-Powered Account'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <p className="text-sm text-gray-400 font-medium">
                Already have an account?{' '}
                <Link href="/login" className="text-indigo-400 font-bold hover:text-indigo-300">Log In</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
