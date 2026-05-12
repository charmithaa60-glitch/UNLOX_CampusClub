'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, Paperclip, Search, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const CONTACTS = [
  { id: 1, name: 'Dr. Ramesh Kumar', role: 'teacher', avatar: 'R', color: 'from-indigo-500 to-purple-600', online: true },
  { id: 2, name: 'Priya Sharma', role: 'student', avatar: 'P', color: 'from-pink-500 to-rose-500', online: true },
  { id: 3, name: 'Rahul Verma', role: 'student', avatar: 'R', color: 'from-emerald-500 to-teal-500', online: false },
  { id: 4, name: 'ML Group – Sem 4', role: 'group', avatar: 'G', color: 'from-amber-500 to-orange-500', online: true, unread: 3 },
  { id: 5, name: 'Ananya Nair', role: 'student', avatar: 'A', color: 'from-violet-500 to-indigo-500', online: false },
];

const SEED_MESSAGES = {
  1: [
    { id: 1, from: 1, text: 'Hello! When is the next assignment due?', time: '10:30 AM' },
    { id: 2, from: 'me', text: 'Binary Tree assignment is due on 15 May. Make sure to handle edge cases.', time: '10:35 AM' },
    { id: 3, from: 1, text: 'Understood! Will submit before the deadline. Thank you!', time: '10:36 AM' },
  ],
  4: [
    { id: 1, from: 4, text: 'Team, please review the project structure before Thursday.', time: '9:00 AM' },
    { id: 2, from: 4, text: 'Slides should be ready by Wednesday.', time: '9:05 AM' },
    { id: 3, from: 'me', text: 'Noted! I will push my part to GitHub tonight.', time: '9:10 AM' },
  ],
};

export default function MessagesPage() {
  const { role } = useAuth();
  const [activeContact, setActiveContact] = useState(CONTACTS[0]);
  const [messages, setMessages] = useState(SEED_MESSAGES);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeContact]);

  const currentMessages = messages[activeContact.id] || [];
  const filtered = CONTACTS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg = { id: Date.now(), from: 'me', text: input.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => ({ ...prev, [activeContact.id]: [...(prev[activeContact.id] || []), newMsg] }));
    setInput('');
  };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Voice not supported in this browser');
    const r = new SR(); r.lang = 'en-US'; r.continuous = false;
    r.onstart = () => setIsListening(true);
    r.onresult = (e) => { setInput(prev => (prev + ' ' + e.results[0][0].transcript).trim()); };
    r.onend = () => setIsListening(false);
    r.start();
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-160px)] flex rounded-3xl overflow-hidden glass-card">
      {/* Contact Sidebar */}
      <div className="w-80 shrink-0 border-r border-white/20 flex flex-col bg-white/40 backdrop-blur-md">
        <div className="p-4 border-b border-white/20">
          <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2 mb-3">
            <Users className="w-5 h-5 text-indigo-500" /> Messages
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm bg-white/70 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.map(c => (
            <motion.button key={c.id} whileHover={{ x: 3 }} onClick={() => setActiveContact(c)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all ${activeContact.id === c.id ? 'bg-indigo-600 text-white' : 'hover:bg-white/60 text-gray-700'}`}>
              <div className="relative shrink-0">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${c.color} flex items-center justify-center text-white font-bold text-sm`}>{c.avatar}</div>
                {c.online && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <p className={`font-semibold text-sm truncate ${activeContact.id === c.id ? 'text-white' : 'text-gray-800'}`}>{c.name}</p>
                  {c.unread && <span className="w-5 h-5 bg-indigo-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shrink-0">{c.unread}</span>}
                </div>
                <p className={`text-xs truncate capitalize ${activeContact.id === c.id ? 'text-indigo-200' : 'text-gray-400'}`}>{c.role}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white/30 backdrop-blur-md">
        {/* Chat Header */}
        <div className="px-5 py-4 border-b border-white/20 flex items-center gap-3 bg-white/40">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${activeContact.color} flex items-center justify-center text-white font-bold`}>
            {activeContact.avatar}
          </div>
          <div>
            <p className="font-bold text-gray-800">{activeContact.name}</p>
            <p className="text-xs text-emerald-500 font-semibold">{activeContact.online ? '● Online' : '○ Offline'}</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <AnimatePresence initial={false}>
            {currentMessages.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex gap-2 ${msg.from === 'me' ? 'flex-row-reverse' : ''} max-w-[75%] ${msg.from === 'me' ? 'ml-auto' : ''}`}>
                {msg.from !== 'me' && (
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${activeContact.color} flex items-center justify-center text-white text-xs font-bold shrink-0 mt-auto`}>
                    {activeContact.avatar}
                  </div>
                )}
                <div>
                  <div className={`px-4 py-2.5 text-sm shadow-sm ${msg.from === 'me' ? 'chat-bubble-user' : 'chat-bubble-ai bg-white text-gray-700'}`}>
                    {msg.text}
                  </div>
                  <p className={`text-[10px] text-gray-400 mt-1 ${msg.from === 'me' ? 'text-right' : ''}`}>{msg.time}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {currentMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${activeContact.color} flex items-center justify-center text-white text-2xl font-bold mb-3 float-anim`}>
                {activeContact.avatar}
              </div>
              <p className="font-semibold text-gray-600">Start your conversation with {activeContact.name}</p>
              <p className="text-xs text-gray-400 mt-1">Messages are end-to-end encrypted</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Row */}
        <div className="p-4 border-t border-white/20 bg-white/40">
          <div className="flex items-center gap-2 bg-white rounded-2xl border border-gray-200 px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-300 transition-all">
            <button className="text-gray-400 hover:text-indigo-500 transition-colors" title="Attach file">
              <Paperclip className="w-5 h-5" />
            </button>
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..." className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder:text-gray-400 py-1" />
            <button onClick={startVoice}
              className={`p-1.5 rounded-full transition-all ${isListening ? 'bg-red-100 text-red-500 animate-pulse' : 'text-gray-400 hover:text-indigo-500'}`}>
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button onClick={handleSend} disabled={!input.trim()}
              className="w-8 h-8 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 rounded-full flex items-center justify-center text-white transition-colors">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
