'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Loader2, ArrowRight, GraduationCap, User, Phone, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: null
  });
  
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const { signup } = useAuth();
  const router = useRouter();

  const handleSignup = async (e) => {
    e?.preventDefault();
    const { name, email, role } = formData;
    
    if (!name || !email || !role) {
      return setError("Please fill in all fields and select a role.");
    }
    
    setError(null);
    setSubmitting(true);
    try {
      const { error: signUpError } = await signup(email, role, name);
      if (signUpError) throw new Error(signUpError);
      
      // Redirect directly to dashboard after signup
      router.push(role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard');
    } catch (err) {
      setError(err.message || "Account creation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FB]">
      {/* Left Pane - Shared Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 items-center justify-center p-12 lg:p-24">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/30 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-400/30 blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        
        <div className="relative z-10 text-white max-w-xl">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-3 mb-10 bg-white/10 backdrop-blur-md w-fit px-5 py-3 rounded-2xl border border-white/20 shadow-xl shadow-indigo-900/20">
              <GraduationCap className="w-8 h-8 text-white" />
              <span className="text-2xl font-black tracking-tight">CampusFlow</span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-extrabold mb-6 leading-tight tracking-tight">
              Begin Your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">Academic Journey</span>
            </h1>
            <p className="text-xl text-indigo-100 font-medium leading-relaxed opacity-90">
              Create your account to start managing your academic life, connecting with peers, and staying organized.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right Pane - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-md relative z-10 my-8"
        >
          <div className="bg-white rounded-[2rem] p-8 sm:p-10 shadow-xl shadow-gray-200/50 border border-gray-100">
            <h2 className="text-3xl font-black text-gray-900 mb-2">Create Account</h2>
            <p className="text-gray-500 font-medium mb-8 text-sm">Fill in your details to get started.</p>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="w-full bg-red-50 text-red-600 text-sm font-bold p-3.5 rounded-xl mb-6 text-center border border-red-100 overflow-hidden">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSignup} className="space-y-5">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="text" required
                  placeholder="Full Name"
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-3.5 pl-12 pr-4 text-gray-900 focus:ring-2 focus:ring-indigo-500 transition-all"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="email" required
                  placeholder="University Email"
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-3.5 pl-12 pr-4 text-gray-900 focus:ring-2 focus:ring-indigo-500 transition-all"
                  value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>

              {/* Role Selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Join as a...</label>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button" 
                    onClick={() => setFormData({...formData, role: 'student'})}
                    className={`p-4 rounded-2xl border-2 text-left transition-all relative ${formData.role === 'student' ? 'border-indigo-600 bg-indigo-50/30' : 'border-gray-100 bg-gray-50/30 hover:border-indigo-200'}`}
                  >
                    <div className={`w-10 h-10 rounded-xl mb-2 flex items-center justify-center ${formData.role === 'student' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-400'}`}>
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className={`font-bold text-sm ${formData.role === 'student' ? 'text-indigo-900' : 'text-gray-600'}`}>Student</span>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setFormData({...formData, role: 'teacher'})}
                    className={`p-4 rounded-2xl border-2 text-left transition-all relative ${formData.role === 'teacher' ? 'border-purple-600 bg-purple-50/30' : 'border-gray-100 bg-gray-50/30 hover:border-purple-200'}`}
                  >
                    <div className={`w-10 h-10 rounded-xl mb-2 flex items-center justify-center ${formData.role === 'teacher' ? 'bg-purple-600 text-white' : 'bg-white text-gray-400'}`}>
                      <User className="w-5 h-5" />
                    </div>
                    <span className={`font-bold text-sm ${formData.role === 'teacher' ? 'text-purple-900' : 'text-gray-600'}`}>Teacher</span>
                  </button>
                </div>
              </div>

              <button 
                type="submit" disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white rounded-xl py-4 font-bold transition-all shadow-lg hover:shadow-xl shadow-indigo-600/20 active:scale-[0.98] flex justify-center items-center gap-2"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
                {!submitting && <UserPlus className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500 font-medium">
                Already have an account?{' '}
                <Link href="/login" className="text-indigo-600 font-bold hover:underline">Log In</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
