'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, UploadCloud, FileText, CheckCircle2, ChevronRight, Calendar, MapPin, Zap } from 'lucide-react';

export default function ScannerPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpload = () => {
    setIsScanning(true);
    setResult(null);
    
    // Simulate AI extraction delay
    setTimeout(() => {
      setIsScanning(false);
      setResult({
        title: "Hackathon Kickoff Meetup",
        date: "Friday, March 20th",
        time: "6:00 PM - 9:00 PM",
        location: "Student Union, Room 302",
        type: "Event"
      });
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col lg:flex-row gap-8 min-h-[calc(100vh-10rem)] items-center">
      
      {/* Upload/Scan Area */}
      <div className="flex-1 w-full bg-white/80 backdrop-blur-xl rounded-[2rem] p-8 shadow-xl shadow-indigo-500/5 border border-indigo-50/50 flex flex-col items-center justify-center text-center relative overflow-hidden group min-h-[400px]">
        
        {/* Animated Background Pulse Line */}
        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-gradient-to-b from-transparent via-indigo-500/20 to-transparent transition-opacity opacity-0 group-hover:opacity-100" />

        <AnimatePresence mode="wait">
          {!isScanning && !result ? (
            <motion.div key="upload" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -20 }} className="flex flex-col items-center z-10">
              <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 group-hover:bg-indigo-100 transition-all duration-300">
                <UploadCloud className="w-10 h-10 text-indigo-500" />
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Smart Notice Scanner</h2>
              <p className="text-gray-500 font-medium max-w-sm mb-8">
                Snap a photo of any campus flyer. Our AI instantly extracts the event details and adds them to your calendar.
              </p>
              
              <button 
                onClick={handleUpload}
                className="bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-2xl hover:shadow-indigo-500/20 active:scale-95 flex items-center gap-2"
              >
                <ScanLine className="w-5 h-5" /> Select Flyer Image
              </button>
            </motion.div>
          ) : isScanning ? (
            <motion.div key="scanning" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} className="flex flex-col items-center z-10 w-full px-8">
              
              <div className="relative w-48 h-64 bg-gray-100 rounded-xl overflow-hidden shadow-inner mb-8 border border-gray-200">
                <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
                <div className="absolute inset-4 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400">
                  <FileText className="w-12 h-12" />
                </div>
                
                {/* Scanning Laser Line */}
                <motion.div 
                  className="absolute left-0 right-0 h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,1)] z-20"
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
                
                {/* Scanning Overlay */}
                <motion.div className="absolute top-0 bottom-0 left-0 right-0 bg-indigo-500/10 z-10"
                  animate={{ height: ['0%', '100%', '0%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
              </div>

              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-500 animate-pulse" /> AI is extracting...
              </h3>
              <p className="text-sm font-medium text-gray-500 mt-2">Extracting dates, times, and locations.</p>
            </motion.div>
          ) : (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center w-full z-10 px-8">
              <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6 text-emerald-600 shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Extraction Complete!</h2>
              <p className="text-gray-500 font-medium mb-8">Ready to add to your CampusFlow schedule.</p>
              <button 
                onClick={() => setResult(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 text-sm"
              >
                Scan Another Flyer
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results Panel */}
      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, x: 20, width: 0 }} 
            animate={{ opacity: 1, x: 0, width: '100%' }}
            className="flex-1 max-w-sm"
          >
            <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-indigo-500/10 border border-gray-100 flex flex-col h-full">
              <h3 className="text-lg font-bold text-gray-400 uppercase tracking-widest mb-6 border-b border-gray-100 pb-4">Extracted Data</h3>
              
              <div className="space-y-6 flex-1">
                <div>
                  <p className="text-xs font-bold text-indigo-500 uppercase mb-1 flex items-center gap-1">Title <Zap className="w-3 h-3"/></p>
                  <p className="font-bold text-xl text-gray-900">{result.title}</p>
                </div>
                
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1 flex items-center gap-1"><Calendar className="w-3 h-3"/> Date & Time</p>
                  <p className="font-bold text-gray-800">{result.date}</p>
                  <p className="text-sm font-medium text-gray-600">{result.time}</p>
                </div>
                
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1 flex items-center gap-1"><MapPin className="w-3 h-3"/> Location</p>
                  <p className="font-bold text-gray-800">{result.location}</p>
                </div>
              </div>

              <button className="w-full mt-8 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-600/30">
                Add to My Events <ChevronRight className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => setResult(null)}
                className="w-full mt-3 text-sm font-bold text-gray-500 hover:text-gray-800 py-2 transition-colors"
              >
                Scan Another Flyer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
