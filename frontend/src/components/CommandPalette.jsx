'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, BookOpen, Map, FileText, Settings, Users, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Toggle on Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
      
      // Toggle on '/' when no input is focused
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsOpen(true);
      }

      // Close on Escape
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const commands = [
    { id: 'dashboard', name: 'Go to Dashboard', icon: Map, route: '/' },
    { id: 'schedule', name: 'View Schedule', icon: Calendar, route: '/schedule' },
    { id: 'assignments', name: 'Manage Assignments', icon: BookOpen, route: '/assignments' },
    { id: 'heatmap', name: 'Campus Live Heatmap', icon: Map, route: '/heatmap' },
    { id: 'scanner', name: 'AI Notice Scanner', icon: FileText, route: '/scanner' },
    { id: 'study_groups', name: 'Find Study Groups', icon: Users, route: '/assignments' },
    { id: 'settings', name: 'Settings', icon: Settings, route: '/' }
  ];

  const filteredCommands = commands.filter(cmd => 
    cmd.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (route) => {
    setIsOpen(false);
    setQuery('');
    router.push(route);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[9998]"
            onClick={() => setIsOpen(false)}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-[9999] overflow-y-auto pt-[10vh] px-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="mx-auto max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="flex items-center px-4 py-4 border-b border-gray-100 bg-gray-50/50">
                <Search className="w-5 h-5 text-gray-400 mr-3 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command or search... (Cmd+K)"
                  className="flex-1 bg-transparent border-none outline-none text-gray-900 placeholder-gray-400"
                />
                <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-gray-400 bg-white border border-gray-200 rounded shrink-0">
                  ESC
                </kbd>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {filteredCommands.length > 0 ? (
                  <div className="space-y-1">
                    {filteredCommands.map((cmd) => (
                      <button
                        key={cmd.id}
                        onClick={() => handleSelect(cmd.route)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left bg-transparent hover:bg-indigo-50 rounded-xl group transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <cmd.icon className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" />
                          <span className="font-medium text-gray-700 group-hover:text-indigo-900">{cmd.name}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <p className="text-gray-500 font-medium">No results found for &quot;{query}&quot;</p>
                  </div>
                )}
              </div>
              
              <div className="px-4 py-3 bg-gray-50 text-xs text-gray-500 font-medium flex justify-between border-t border-gray-100">
                <span>Use keyboard to navigate</span>
                <span className="flex gap-3">
                  <span><kbd className="bg-white px-1.5 py-0.5 rounded border shadow-sm mx-1">↑</kbd><kbd className="bg-white px-1.5 py-0.5 rounded border shadow-sm">↓</kbd> to navigate</span>
                  <span><kbd className="bg-white px-1.5 py-0.5 rounded border shadow-sm ml-1">↵</kbd> to select</span>
                </span>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
