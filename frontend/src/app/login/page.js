'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Loader2, ArrowRight, GraduationCap, BookOpen, Sparkles, Shield, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const AIOrb = dynamic(() => import('@/components/AIOrb'), { ssr: false });

function ParticleBg() {
  const ref = useRef(null);
  useEffect(() => {
    let animId, renderer, scene, camera, particles;
    async function init() {
      const THREE = await import('three');
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 5;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      if (ref.current) ref.current.appendChild(renderer.domElement);
      const geo = new THREE.BufferGeometry();
      const count = 180;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 20;
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color: 0x818cf8, size: 0.06, transparent: true, opacity: 0.7 });
      particles = new THREE.Points(geo, mat);
      scene.add(particles);
      const animate = () => {
        animId = requestAnimationFrame(animate);
        particles.rotation.y += 0.0008;
        particles.rotation.x += 0.0004;
        renderer.render(scene, camera);
      };
      animate();
    }
    init();
    return () => { cancelAnimationFrame(animId); if (renderer) renderer.dispose(); if (ref.current && renderer?.domElement) { try { ref.current.removeChild(renderer.domElement); } catch(_){} } };
  }, []);
  return <div ref={ref} className="absolute inset-0 pointer-events-none" />;
}

const roles = [
  {
    id: 'student',
    title: 'Student',
    subtitle: 'Access schedules, assignments & AI buddy',
    icon: GraduationCap,
    gradient: 'from-indigo-500 to-violet-600',
    border: 'border-indigo-500',
    glow: 'shadow-indigo-500/40',
    features: ['AI Study Planner', 'Placement Hub', 'Smart Analytics'],
  },
  {
    id: 'lecturer',
    title: 'Lecturer',
    subtitle: 'Manage classes, evaluate & track students',
    icon: BookOpen,
    gradient: 'from-purple-500 to-pink-600',
    border: 'border-purple-500',
    glow: 'shadow-purple-500/40',
    features: ['Student Analytics', 'AI Grading', 'Topic Insights'],
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Added password state
  const [role, setRole] = useState(null);
  const [step, setStep] = useState(1); // 1=role select, 2=email+login
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { loginWithEmail } = useAuth();
  const router = useRouter();

  const handleSelectRole = (r) => { 
    setRole(r); 
    setError(null); 
    setEmail(''); // Clear email on role change
    setPassword(''); // Clear password on role change
  };

  const handleContinue = () => {
    if (!role) return setError('Please select your role to continue.');
    setError(null);
    setEmail(''); // Reset form fields when moving to step 2
    setPassword('');
    setStep(2);
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email || !password) return setError('Please enter both email and password.'); // Updated check
    setError(null);
    setSubmitting(true);
    try {
      const { error: err } = await loginWithEmail(email, role, password); // Passed password
      if (err) {
        setError(err || 'Login failed. Please try again.');
        return;
      }
      router.push(role === 'lecturer' || role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0B1120 0%, #1E1B4B 40%, #0F172A 100%)' }}>
      <ParticleBg />

      {/* Ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-600/15 blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-10">
        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-black text-white tracking-tight">UNLOX <span className="neon-text">CampusClub</span></span>
          </div>
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs text-indigo-300 font-semibold tracking-wider uppercase">AI-Powered Academic Platform</span>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* STEP 1: Role Selection */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -60, scale: 0.95 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="space-y-6">
              <div className="text-center">
                <h1 className="text-3xl font-extrabold text-white mb-2">Who are you?</h1>
                <p className="text-gray-400 text-sm">Select your role to get a personalised experience</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl mx-auto">
                {roles.map((r, i) => {
                  const Icon = r.icon;
                  const selected = role === r.id;
                  return (
                    <motion.button key={r.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }} whileHover={{ scale: 1.03, y: -4 }} whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectRole(r.id)}
                      className={`relative p-7 rounded-3xl border-2 text-left transition-all duration-300 overflow-hidden group
                        ${selected ? `${r.border} bg-white/10 shadow-2xl ${r.glow}` : 'border-white/10 bg-white/5 hover:bg-white/8 hover:border-white/20'}`}>

                      {/* Shimmer on selected */}
                      {selected && <div className="holo-shimmer absolute inset-0 rounded-3xl" />}

                      {/* Selected indicator */}
                      {selected && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                          className="absolute top-4 right-4 w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                          <Shield className="w-3.5 h-3.5 text-white" />
                        </motion.div>
                      )}

                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${r.gradient} flex items-center justify-center mb-4 shadow-lg transition-transform duration-300 ${selected ? 'scale-110' : 'group-hover:scale-105'}`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <h3 className="text-xl font-extrabold text-white mb-1">{r.title}</h3>
                      <p className="text-gray-400 text-sm mb-4">{r.subtitle}</p>
                      <ul className="space-y-1.5">
                        {r.features.map(f => (
                          <li key={f} className="flex items-center gap-2 text-xs text-gray-300">
                            <Zap className="w-3 h-3 text-indigo-400 shrink-0" />{f}
                          </li>
                        ))}
                      </ul>
                    </motion.button>
                  );
                })}
              </div>

              {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-red-400 text-sm font-medium">{error}</motion.p>}

              <div className="flex flex-col items-center gap-3">
                <motion.button onClick={handleContinue} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="btn-glow px-10 py-3.5 text-base font-bold flex items-center gap-2">
                  Continue as {role ? (role === 'student' ? 'Student' : 'Lecturer') : '...'} <ArrowRight className="w-5 h-5" />
                </motion.button>
                <p className="text-xs text-gray-500">No account? <Link href="/signup" className="text-indigo-400 hover:text-indigo-300 font-semibold">Sign up free</Link></p>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Email Login */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 60, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="max-w-md mx-auto">
              <div className="glass-card neon-card p-8 space-y-6" style={{ background: 'rgba(15,23,42,0.7)' }}>
                {/* Role badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${role === 'student' ? 'from-indigo-500 to-violet-600' : 'from-purple-500 to-pink-600'} flex items-center justify-center`}>
                      {role === 'student' ? <GraduationCap className="w-5 h-5 text-white" /> : <BookOpen className="w-5 h-5 text-white" />}
                    </div>
                    <div>
                      <p className="text-white font-bold capitalize">{role} Login</p>
                      <p className="text-gray-400 text-xs">Enter your university credentials</p>
                    </div>
                  </div>
                  <div className="float-anim"><AIOrb size={48} /></div>
                </div>

                <h2 className="text-2xl font-extrabold text-white">Welcome Back 👋</h2>

                <AnimatePresence>
                  {error && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }} className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium p-3 rounded-xl overflow-hidden">
                    {error}
                  </motion.div>}
                </AnimatePresence>

                <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input 
                      type="email" 
                      required 
                      value={email} 
                      onChange={e => setEmail(e.target.value)}
                      placeholder="university@email.edu"
                      autoComplete="new-email"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium text-sm" />
                  </div>

                  <div className="relative">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input 
                      type="password" 
                      required 
                      value={password} 
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="new-password"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium text-sm" />
                  </div>

                  <motion.button type="submit" disabled={submitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="btn-glow w-full py-3.5 text-base font-bold flex items-center justify-center gap-2">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Sign In <ArrowRight className="w-5 h-5" /></>}
                  </motion.button>
                </form>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <button onClick={() => { setStep(1); setError(null); }} className="hover:text-gray-300 transition-colors">← Change role</button>
                  <Link href="/signup" className="text-indigo-400 hover:text-indigo-300 font-semibold">New account →</Link>
                </div>
              </div>

              <p className="text-center text-xs text-gray-600 mt-4">
                Enter your registered email and password to access your dashboard.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
