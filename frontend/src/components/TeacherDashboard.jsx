'use client';
import { motion } from 'framer-motion';
import { Users, BookOpen, BarChart3, Clock, AlertTriangle, Plus, UploadCloud } from 'lucide-react';
import StatCard from '@/components/StatCard';

export default function TeacherDashboard({ profile }) {
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Greeting Banner */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 rounded-3xl p-6 text-white relative overflow-hidden shadow-xl shadow-emerald-600/20"
      >
        <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <h2 className="text-3xl font-extrabold tracking-tight">{greeting()}, Professor {profile.name?.split(' ')[1] || profile.name?.split(' ')[0]} 👋</h2>
          <p className="text-emerald-50 mt-1 font-medium text-lg">Here is the overview of your active courses.</p>
        </div>
      </motion.div>

      {/* Top Stats Array */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users className="w-6 h-6 text-emerald-600" />} iconBg="bg-emerald-100" label="Total Students" value="120" subtitle="Across 3 active courses" />
        <StatCard icon={<BookOpen className="w-6 h-6 text-indigo-600" />} iconBg="bg-indigo-100" label="Active Assignments" value="8" subtitle="Due this week" />
        <StatCard icon={<AlertTriangle className="w-6 h-6 text-amber-600" />} iconBg="bg-amber-100" label="Upcoming Exams" value="3" subtitle="Scheduled for next month" />
        <StatCard icon={<Clock className="w-6 h-6 text-blue-600" />} iconBg="bg-blue-100" label="Recent Submissions" value="24" subtitle="Pending review" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Course Analytics */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-sm border border-gray-100/50">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500" /> Active Course Analytics
            </h3>
            
            <div className="space-y-4">
              {[
                { name: 'Introduction to Computer Science (CS101)', comp: 92, students: 85 },
                { name: 'Data Structures and Algorithms (CS201)', comp: 74, students: 42 },
                { name: 'Advanced Web Development (CS305)', comp: 95, students: 15 },
              ].map((course, i) => (
                <div key={i} className="p-4 rounded-xl border border-gray-100 hover:border-indigo-100 hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{course.name}</h4>
                      <p className="text-xs text-gray-500 font-medium">{course.students} Registered Students</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${course.comp > 80 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {course.comp}% Completion
                    </span>
                  </div>
                  
                  {/* FEATURE 6: FACULTY ANALYTICS BAR CHART */}
                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase mb-1">
                      <span>0%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                    <div className="w-full h-4 bg-gray-100 rounded-lg overflow-hidden flex relative shadow-inner">
                      {/* Grid lines */}
                      <div className="absolute inset-x-0 h-full flex justify-between pointer-events-none opacity-20">
                        <div className="w-px h-full bg-black/10" />
                        <div className="w-px h-full bg-black/10" />
                        <div className="w-px h-full bg-black/10" />
                      </div>
                      
                      <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${course.comp}%` }} 
                        transition={{ duration: 1.2, type: 'spring', bounce: 0.3 }} 
                        className={`h-full relative z-10 ${course.comp > 80 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-amber-500 to-amber-400'}`} 
                      >
                         <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-[progress_1s_linear_infinite]" />
                      </motion.div>
                    </div>
                    <div className="flex justify-between mt-2 text-[11px] font-medium text-gray-500">
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Submitted</span>
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-gray-200" /> Pending</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Quick Actions */}
        <div className="space-y-6">
          
          {/* Create Assignment Panel */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-sm border border-gray-100/50">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" /> Quick Actions
            </h3>
            
            <button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl py-4 font-bold shadow-lg hover:shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 mb-3">
              <Plus className="w-5 h-5" /> Broadcast New Assignment
            </button>
            
            <button className="w-full bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl py-4 font-bold transition-all flex items-center justify-center gap-2">
              <UploadCloud className="w-5 h-5" /> Upload Grades
            </button>
          </div>

          {/* Student Alerts */}
          <div className="bg-red-50/50 rounded-2xl p-5 border border-red-100">
             <h3 className="font-semibold text-red-900 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" /> Attention Required
            </h3>
            <div className="space-y-2">
              <div className="bg-white p-3 rounded-xl border border-red-100 shadow-sm">
                <p className="text-sm font-bold text-gray-900">Michael S.</p>
                <p className="text-xs text-gray-500">Missed last 3 assignments in CS201.</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-red-100 shadow-sm">
                <p className="text-sm font-bold text-gray-900">Emma R.</p>
                <p className="text-xs text-gray-500">Requested extension for Midterm Project.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
