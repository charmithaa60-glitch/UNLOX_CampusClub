'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Target, CheckCircle2, Flame, BellOff } from 'lucide-react';

export default function FocusModePage() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work'); // 'work' or 'break'
  
  // Mock active task
  const [task, setTask] = useState({ title: "Read Chapter 4 for Biology", completed: false });

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      // Auto-switch mode on complete
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsActive(false);
      if (mode === 'work') {
        setMode('break');
        setTimeLeft(5 * 60);
      } else {
        setMode('work');
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60);
  };
  
  const switchMode = (newMode) => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(newMode === 'work' ? 25 * 60 : 5 * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progressPercent = mode === 'work' 
    ? ((25 * 60 - timeLeft) / (25 * 60)) * 100 
    : ((5 * 60 - timeLeft) / (5 * 60)) * 100;

  return (
    <div className="max-w-4xl mx-auto min-h-[calc(100vh-8rem)] flex items-center justify-center relative">
      
      {/* Immersive Background Blur for Focus */}
      {isActive && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[-1] bg-black/5 backdrop-blur-3xl transition-all duration-1000" 
        />
      )}

      <div className="w-full">
        {/* Banner */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
              Deep Focus <Flame className="w-8 h-8 text-orange-500 animate-pulse" />
            </h1>
            <p className="text-gray-500 font-medium mt-1 flex items-center gap-2">
              <BellOff className="w-4 h-4 text-indigo-400" /> Notifications are silenced in Focus Mode.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center cursor-default">
          
          {/* Timer Section */}
          <div className="bg-white/90 backdrop-blur-xl rounded-[3rem] p-10 shadow-2xl shadow-indigo-500/10 border border-white flex flex-col items-center">
            
            <div className="flex bg-gray-100/80 p-1.5 rounded-full mb-10 w-full max-w-[240px]">
              <button onClick={() => switchMode('work')} className={`flex-1 py-2 px-4 rounded-full text-sm font-bold transition-all ${mode === 'work' ? 'bg-white text-indigo-600 shadow-md' : 'text-gray-500 hover:text-gray-900'}`}>Pomodoro</button>
              <button onClick={() => switchMode('break')} className={`flex-1 py-2 px-4 rounded-full text-sm font-bold transition-all ${mode === 'break' ? 'bg-white text-emerald-600 shadow-md' : 'text-gray-500 hover:text-gray-900'}`}>Short Break</button>
            </div>

            <div className="relative w-64 h-64 flex items-center justify-center mb-8">
              {/* SVG Progress Circle */}
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle cx="128" cy="128" r="120" fill="none" strokeWidth="8" className="stroke-gray-100" />
                <motion.circle 
                  cx="128" cy="128" r="120" fill="none" strokeWidth="8" 
                  strokeLinecap="round"
                  className={mode === 'work' ? "stroke-indigo-500" : "stroke-emerald-500"}
                  initial={{ strokeDasharray: "753 753", strokeDashoffset: 753 }}
                  animate={{ strokeDashoffset: 753 - (753 * progressPercent) / 100 }}
                  transition={{ duration: 0.5, ease: "linear" }}
                />
              </svg>
              
              <div className="text-center z-10 w-full">
                <AnimatePresence mode="popLayout">
                  <motion.div 
                    key={minutes + seconds} 
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }}
                    transition={{ duration: 0.15 }}
                    className={`text-6xl font-black tracking-tighter ${mode === 'work' ? 'text-indigo-900' : 'text-emerald-900'}`}
                  >
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                  </motion.div>
                </AnimatePresence>
                <p className={`text-sm font-bold uppercase tracking-widest mt-2 ${mode === 'work' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                  {mode === 'work' ? 'Time to focus' : 'Time to chill'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button onClick={resetTimer} className="w-14 h-14 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors">
                <RotateCcw className="w-6 h-6" />
              </button>
              <button onClick={toggleTimer} className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all hover:scale-105 active:scale-95 ${isActive ? 'bg-amber-500 shadow-amber-500/30 line-through' : mode === 'work' ? 'bg-indigo-600 shadow-indigo-600/30' : 'bg-emerald-500 shadow-emerald-500/30'}`}>
                {isActive ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
              </button>
            </div>
          </div>

          {/* Current Task Section */}
          <div className="flex flex-col gap-6">
            <motion.div 
              initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
              className={`bg-white/90 backdrop-blur-xl rounded-3xl p-8 shadow-xl border-2 transition-colors ${task.completed ? 'border-emerald-200 bg-emerald-50/50' : 'border-indigo-100 shadow-indigo-500/5'}`}
            >
              <div className="flex items-center gap-3 mb-6">
                <Target className="w-6 h-6 text-indigo-500" />
                <h3 className="text-xl font-bold text-gray-900">Current Objective</h3>
              </div>
              
              <div 
                onClick={() => setTask({ ...task, completed: !task.completed })}
                className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors cursor-pointer group"
              >
                <div className={`mt-1 flex-shrink-0 transition-colors ${task.completed ? 'text-emerald-500' : 'text-gray-300 group-hover:text-indigo-400'}`}>
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <p className={`text-2xl font-bold transition-all ${task.completed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                    {task.title}
                  </p>
                  <p className="text-indigo-500 font-medium text-sm mt-2">Due tomorrow · High Priority</p>
                </div>
              </div>
            </motion.div>
            
            <div className="bg-indigo-50/80 rounded-3xl p-6 border border-indigo-100 text-indigo-800 flex gap-4">
              <div className="text-2xl">🧠</div>
              <p className="font-medium text-sm leading-relaxed">
                <strong className="block mb-1">Focus Tip:</strong> 
                Breaking a complex assignment into 25-minute pomodoro chunks dramatically reduces test anxiety and increases retention. You got this!
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
