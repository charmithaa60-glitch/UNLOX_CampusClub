'use client';
import { useState, useRef, useEffect, useMemo } from 'react';
import { MessageCircle, X, Send, Bot, User as UserIcon, Mic, MicOff, Volume2, VolumeX, Sparkles, Zap, BrainCircuit, Calendar, Award } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import dynamic from 'next/dynamic';

const AIOrb = dynamic(() => import('@/components/AIOrb'), { ssr: false });

import { api } from '@/services/api';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const { role, user } = useAuth();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [muteTTS, setMuteTTS] = useState(false);
  const messagesEndRef = useRef(null);
  
  const botName = role === 'lecturer' ? 'Commander AI' : 'StudentBuddy';
  
  const [messages, setMessages] = useState([
    { role: 'bot', content: `Identity verified. I am ${botName}. How can I optimize your academic operations today?`, type: 'text' }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isLoading, isOpen]);

  // --- VOICE SYNTHESIS (TTS) ---
  const speak = (text) => {
    if (muteTTS || typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 1;
    utterance.rate = 1.05;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  // --- VOICE RECOGNITION (STT) ---
  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
      if (transcript.length > 5) handleSend(null, transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleSend = async (e, directInput = null) => {
    e?.preventDefault();
    const userMsg = directInput || input.trim();
    if (!userMsg || isLoading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const data = await api.chat(userMsg);
      const reply = data.reply || "Protocol anomaly: AI brain did not return a response.";
      
      setMessages(prev => [...prev, { role: 'bot', content: reply }]);
      speak(reply);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { role: 'bot', content: "Neural link offline. Reconnecting to command center..." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 40, scale: 0.9, filter: 'blur(10px)' }}
            className="fixed bottom-24 right-6 w-[400px] max-w-[calc(100vw-3rem)] bg-[#080C18]/80 backdrop-blur-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-[2.5rem] overflow-hidden z-[100] flex flex-col h-[600px] max-h-[80vh]"
          >
            {/* Header */}
            <div className="p-6 pb-4 flex items-center justify-between border-b border-white/5 bg-gradient-to-b from-white/5 to-transparent">
              <div className="flex items-center gap-4">
                <div className="relative w-12 h-12">
                   <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full" />
                   <AIOrb size={48} active={isLoading || isSpeaking} />
                </div>
                <div>
                  <h3 className="text-white font-black text-base tracking-tighter leading-tight flex items-center gap-2">
                    {botName} <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse" />
                  </h3>
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400/80">Quantum Intelligence Layer</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setMuteTTS(!muteTTS)} className="p-2 rounded-xl hover:bg-white/5 text-slate-400 transition-colors">
                  {muteTTS ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button onClick={() => setIsOpen(false)} className="p-2 rounded-xl hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar flex flex-col gap-6 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat opacity-95">
              {messages.map((msg, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex gap-3 max-w-[90%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div className={`shrink-0 mt-1 ${msg.role === 'user' ? 'hidden' : ''}`}>
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                      <Zap className="w-4 h-4 text-indigo-400" />
                    </div>
                  </div>
                  <div className={`px-5 py-4 rounded-[1.5rem] text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white font-bold rounded-tr-none shadow-lg shadow-indigo-500/20' 
                      : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none backdrop-blur-md'
                  }`}>
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                    
                    {/* Dynamic Holographic Cards */}
                    {msg.role === 'bot' && (
                      <div className="flex flex-col gap-3 mt-3">
                        {msg.content.includes('Assignments') && (
                          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-4 group hover:bg-indigo-500/20 transition-all">
                            <Award className="w-8 h-8 text-indigo-400 group-hover:scale-110 transition-transform" />
                            <div>
                              <p className="text-[10px] font-black uppercase text-indigo-300">Academic Task Link</p>
                              <p className="text-xs text-indigo-200/60">View all assignments in dashboard</p>
                            </div>
                          </motion.div>
                        )}
                        {msg.content.includes('Schedule') && (
                          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center gap-4 group hover:bg-purple-500/20 transition-all">
                            <Calendar className="w-8 h-8 text-purple-400 group-hover:scale-110 transition-transform" />
                            <div>
                              <p className="text-[10px] font-black uppercase text-purple-300">Live Timetable Sync</p>
                              <p className="text-xs text-purple-200/60">Optimized for today&apos;s classes</p>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                  </div>
                  <div className="bg-white/5 px-5 py-4 rounded-[1.5rem] rounded-tl-none border border-white/10 flex gap-2 items-center">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 pt-2 bg-gradient-to-t from-[#080C18] to-transparent">
              <form onSubmit={handleSend} className="relative group">
                <div className={`absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2rem] blur opacity-20 group-focus-within:opacity-40 transition duration-1000 group-focus-within:duration-200`} />
                <div className="relative flex items-center gap-2 bg-[#0F172A] border border-white/10 rounded-[2rem] p-2 transition-all">
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                      isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-white/5 text-slate-400'
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>

                  <input 
                    type="text" 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder={isListening ? "Listening..." : "Execute command..."} 
                    className="flex-1 bg-transparent px-2 py-2 text-sm outline-none text-white placeholder:text-slate-600"
                    disabled={isLoading}
                  />
                  
                  <button 
                    type="submit" 
                    disabled={isLoading || !input.trim()}
                    className="w-10 h-10 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-white/5 disabled:text-slate-600 flex items-center justify-center text-white transition-all shadow-lg shadow-indigo-500/20"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Futuristic Launcher */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-[101] w-16 h-16 rounded-[2rem] flex items-center justify-center shadow-2xl transition-all duration-500 group overflow-hidden ${
          isOpen ? 'bg-[#0F172A] border border-white/10' : 'bg-gradient-to-br from-indigo-500 to-purple-600'
        }`}
      >
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 90 }}>
              <X className="w-6 h-6 text-white" />
            </motion.div>
          ) : (
            <motion.div key="chat" className="relative" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}>
              <BrainCircuit className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#080C18] animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}
