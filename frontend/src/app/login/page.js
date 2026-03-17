'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Loader2, ArrowRight, GraduationCap, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  // Fields
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(null); // 'student' or 'teacher'
  
  // Statuses
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const { loginWithEmail } = useAuth();
  const router = useRouter();

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email) return setError("Please enter your university email.");
    if (!role) return setError("Please select Student or Teacher to continue.");
    
    setError(null);
    setSubmitting(true);
    try {
      const { data, error } = await loginWithEmail(email, role);
      if (error) throw new Error(error);
      
      // Explicitly push to dashboard if context update doesn't trigger LayoutShell immediately
      const target = role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard';
      router.push(target);
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FB]">
      
      {/* Left Pane - Branding & Illustration (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 items-center justify-center p-12 lg:p-24">
        {/* Animated Background blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/30 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-400/30 blur-[120px] pointer-events-none" />
        
        {/* Grid Pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

        <div className="relative z-10 text-white max-w-xl">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-10 bg-white/10 backdrop-blur-md w-fit px-5 py-3 rounded-2xl border border-white/20 shadow-xl shadow-indigo-900/20">
              <GraduationCap className="w-8 h-8 text-white" />
              <span className="text-2xl font-black tracking-tight">CampusFlow</span>
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-extrabold mb-6 leading-tight tracking-tight">
              Orchestrate Your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">Academic Life</span>
            </h1>
            
            <p className="text-xl text-indigo-100 font-medium leading-relaxed mb-12 opacity-90">
              A deeply integrated platform connecting students and teachers. Manage assignments, track progress, and stay on top of campus events in one beautiful workspace.
            </p>

            <div className="flex items-center gap-6">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={`w-12 h-12 rounded-full border-2 border-indigo-700 flex items-center justify-center text-xs font-bold shadow-lg ${
                    i===1?'bg-red-400':i===2?'bg-emerald-400':i===3?'bg-amber-400':'bg-blue-400'
                  }`}>
                    <User className="w-5 h-5 text-white/90" />
                  </div>
                ))}
              </div>
              <div className="text-sm font-medium text-indigo-100">
                Join <span className="font-bold text-white">4,000+</span> active users
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Pane - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile Only Header */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-10">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black text-gray-900 tracking-tight">CampusFlow</span>
          </div>

          <div className="bg-white rounded-[2rem] p-8 sm:p-10 shadow-xl shadow-gray-200/50 border border-gray-100">
            <h2 className="text-3xl font-black text-gray-900 mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-500 font-medium mb-8 text-sm">
              Sign in with your university email.
            </p>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="w-full bg-red-50 text-red-600 text-sm font-bold p-3.5 rounded-xl mb-6 text-center border border-red-100 overflow-hidden">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ---> LOGIN FLOW <--- */}
            <form onSubmit={handleLogin} className="w-full space-y-6">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="email" required
                  value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="University Email"
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-3.5 pl-12 pr-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
                />
              </div>

              {/* Role Selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                  I am a...
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button" 
                    onClick={() => setRole('student')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all relative overflow-hidden group ${role === 'student' ? 'border-indigo-600 bg-indigo-50/30' : 'border-gray-100 bg-gray-50/30 hover:border-indigo-200'}`}
                  >
                    <div className={`w-10 h-10 rounded-xl mb-2 flex items-center justify-center ${role === 'student' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-400'}`}>
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className={`font-bold text-sm ${role === 'student' ? 'text-indigo-900' : 'text-gray-600'}`}>Student</span>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setRole('teacher')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all relative overflow-hidden group ${role === 'teacher' ? 'border-purple-600 bg-purple-50/30' : 'border-gray-100 bg-gray-50/30 hover:border-purple-200'}`}
                  >
                    <div className={`w-10 h-10 rounded-xl mb-2 flex items-center justify-center ${role === 'teacher' ? 'bg-purple-600 text-white' : 'bg-white text-gray-400'}`}>
                      <User className="w-5 h-5" />
                    </div>
                    <span className={`font-bold text-sm ${role === 'teacher' ? 'text-purple-900' : 'text-gray-600'}`}>Teacher</span>
                  </button>
                </div>
              </div>

              <button 
                type="submit" disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white rounded-xl py-4 font-bold transition-all shadow-lg hover:shadow-xl shadow-indigo-600/20 active:scale-[0.98] flex justify-center items-center gap-2"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log In'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col items-center justify-center gap-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center">
                CampusFlow Academic Portal
              </p>
              <p className="text-sm text-gray-500 font-medium mt-2">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="text-indigo-600 font-bold hover:underline">Sign Up</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
