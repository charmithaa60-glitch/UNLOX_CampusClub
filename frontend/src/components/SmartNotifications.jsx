'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, BrainCircuit } from 'lucide-react';

export default function SmartNotifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Simulate AI detecting patterns and triggering a notification after a few seconds
    const timer = setTimeout(() => {
      setNotifications(prev => [
        ...prev,
        {
          id: Date.now(),
          title: 'Optimal Study Time',
          message: 'You usually study around this time. Ready to dive into your Data Structures assignment?',
          time: 'Just now'
        }
      ]);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-80">
      <AnimatePresence>
        {notifications.map(notification => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="bg-white/90 backdrop-blur-xl border border-indigo-100 rounded-2xl p-4 shadow-2xl flex items-start gap-4 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500" />
            
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center shrink-0 border border-indigo-100">
              <BrainCircuit className="w-5 h-5 text-indigo-600" />
            </div>
            
            <div className="flex-1 min-w-0 pr-6">
              <h4 className="text-sm font-bold text-gray-900">{notification.title}</h4>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">{notification.message}</p>
              <span className="text-[10px] font-bold text-indigo-400 mt-2 block uppercase tracking-wider">{notification.time}</span>
            </div>

            <button 
              onClick={() => removeNotification(notification.id)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
