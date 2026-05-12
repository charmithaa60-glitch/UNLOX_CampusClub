'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookMarked, Sparkles, ExternalLink, ChevronDown, ChevronUp, Flame } from 'lucide-react';

const topicData = [
  { topic: 'Recursion & Backtracking', subject: 'Data Structures', difficulty: 88, color: '#ef4444' },
  { topic: 'Dynamic Programming', subject: 'Data Structures', difficulty: 82, color: '#f97316' },
  { topic: 'SQL Joins & Subqueries', subject: 'DBMS', difficulty: 74, color: '#f59e0b' },
  { topic: 'Neural Networks', subject: 'ML', difficulty: 78, color: '#f97316' },
  { topic: 'Normalization (1NF–3NF)', subject: 'DBMS', difficulty: 65, color: '#eab308' },
  { topic: 'Graph Traversals (BFS/DFS)', subject: 'Data Structures', difficulty: 70, color: '#eab308' },
  { topic: 'Overfitting & Regularization', subject: 'ML', difficulty: 60, color: '#84cc16' },
  { topic: 'Linked List Operations', subject: 'Data Structures', difficulty: 40, color: '#22c55e' },
];

const resources = {
  'Recursion & Backtracking': [
    { title: 'Recursion Masterclass – Abdul Bari', url: 'https://youtube.com', type: 'YouTube' },
    { title: 'Backtracking Problems – NeetCode', url: 'https://youtube.com', type: 'YouTube' },
  ],
  'Dynamic Programming': [
    { title: 'DP from Zero to Hero – Aditya Verma', url: 'https://youtube.com', type: 'YouTube' },
    { title: 'DP Patterns – LeetCode Discuss', url: 'https://leetcode.com', type: 'Article' },
  ],
  'SQL Joins & Subqueries': [
    { title: 'SQL Joins Explained – Programming with Mosh', url: 'https://youtube.com', type: 'YouTube' },
  ],
  'Neural Networks': [
    { title: '3Blue1Brown Neural Networks Series', url: 'https://youtube.com', type: 'YouTube' },
  ],
};

const explanations = {
  'Recursion & Backtracking': 'Recursion is a function calling itself. Backtracking builds on recursion by exploring candidates and abandoning those that fail constraints. Most students confuse the base case with the recursive case — ensure exercises on tree traversals before N-Queens problems.',
  'Dynamic Programming': 'DP solves problems by breaking them into overlapping subproblems and storing results (memoisation/tabulation). The key insight students miss: identify if the problem has "optimal substructure". Start with Fibonacci, then move to 0/1 Knapsack.',
  'SQL Joins & Subqueries': 'Students struggle distinguishing INNER JOIN vs LEFT JOIN and writing correlated subqueries. Use visual diagrams (Venn diagrams) to explain join behaviour, then practise with the Northwind database schema.',
  'Neural Networks': 'Confusion arises around backpropagation and vanishing gradients. Recommend the 3Blue1Brown visual series, then implement a 2-layer NN from scratch in NumPy before moving to PyTorch.',
};

export default function TopicsPage() {
  const [expanded, setExpanded] = useState(null);
  const [aiInsight, setAiInsight] = useState({});
  const [loading, setLoading] = useState(null);
  const [subjectFilter, setSubjectFilter] = useState('All');
  const subjects = ['All', 'Data Structures', 'DBMS', 'ML'];

  const filtered = subjectFilter === 'All' ? topicData : topicData.filter(t => t.subject === subjectFilter);

  const generateInsight = async (topic) => {
    setLoading(topic);
    await new Promise(r => setTimeout(r, 1100));
    setAiInsight(prev => ({ ...prev, [topic]: explanations[topic] || 'AI analysis complete. Students show consistent difficulty with abstract reasoning in this topic. Suggest introducing visual diagrams and worked examples before problem sets.' }));
    setLoading(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-7 text-white"
        style={{ background: 'linear-gradient(135deg,#1E1B4B,#7C3AED,#EC4899)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Flame className="w-5 h-5 text-orange-300" />
          <span className="text-purple-200 text-xs font-bold uppercase tracking-widest">AI Diagnostic Engine</span>
        </div>
        <h1 className="text-3xl font-extrabold mb-1">Difficult Topics Detector</h1>
        <p className="text-purple-200 text-sm">AI surfaces the topics your class struggles with and curates targeted resources.</p>
      </motion.div>

      {/* Subject Filter */}
      <div className="flex gap-2">
        {subjects.map(s => (
          <button key={s} onClick={() => setSubjectFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${subjectFilter === s ? 'sem-tab-active' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Topic Heatmap Grid */}
      <div>
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Class Difficulty Heatmap</h3>
        <div className="flex flex-wrap gap-2">
          {filtered.map((t, i) => (
            <motion.button key={i} whileHover={{ scale: 1.06 }} onClick={() => setExpanded(expanded === t.topic ? null : t.topic)}
              className="px-3 py-1.5 rounded-full text-xs font-bold text-white transition-all shadow-md"
              style={{ background: t.color, opacity: 0.4 + (t.difficulty / 100) * 0.6, boxShadow: `0 0 ${t.difficulty / 5}px ${t.color}80` }}>
              {t.topic} ({t.difficulty}%)
            </motion.button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">Darker = higher difficulty. Based on class-average marks analysis.</p>
      </div>

      {/* Topic Cards */}
      <div className="space-y-3">
        {filtered.sort((a, b) => b.difficulty - a.difficulty).map((t, i) => (
          <motion.div key={t.topic} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="glass-card overflow-hidden" style={{ borderColor: `${t.color}40` }}>
            <div className="p-5 cursor-pointer" onClick={() => setExpanded(expanded === t.topic ? null : t.topic)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                    style={{ background: t.color }}>
                    {t.difficulty}%
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{t.topic}</h3>
                    <p className="text-xs text-gray-400">{t.subject}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-gray-100 rounded-full h-2">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${t.difficulty}%` }} transition={{ duration: 0.8, delay: i * 0.06 }}
                      className="h-2 rounded-full" style={{ background: t.color }} />
                  </div>
                  {expanded === t.topic ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </div>
              </div>
            </div>

            <AnimatePresence>
              {expanded === t.topic && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-gray-100">
                  <div className="p-5 space-y-4">
                    <button onClick={() => generateInsight(t.topic)}
                      className="btn-glow flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4" />
                      {loading === t.topic ? 'Analysing...' : 'Generate AI Teaching Insight'}
                    </button>

                    {loading === t.topic && (
                      <div className="flex gap-1">
                        {[0,1,2].map(k => <div key={k} className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: `${k*0.15}s` }} />)}
                      </div>
                    )}

                    {aiInsight[t.topic] && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-xl border text-sm leading-relaxed text-purple-900"
                        style={{ background: `${t.color}10`, borderColor: `${t.color}30` }}>
                        🤖 <strong>AI Insight:</strong> {aiInsight[t.topic]}
                      </motion.div>
                    )}

                    {resources[t.topic] && (
                      <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Curated Resources</h4>
                        <div className="space-y-2">
                          {resources[t.topic].map((r, j) => (
                            <a key={j} href={r.url} target="_blank" rel="noreferrer"
                              className="flex items-center justify-between p-3 rounded-xl bg-white border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 transition-all group">
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${r.type === 'YouTube' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>{r.type}</span>
                                <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-700">{r.title}</span>
                              </div>
                              <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-indigo-500" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
