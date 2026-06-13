'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Search, Tag, Filter, ShieldCheck, MessageCircle, AlertCircle, X } from 'lucide-react';

const initialListings = [
  { id: 1, title: 'Calculus Early Transcendentals 9th Ed', price: 45, seller: 'Sarah L.', condition: 'Like New', category: 'Books', date: '2h ago', image: '/images/calculus_book.png' },
  { id: 2, title: 'IKEA Desk Lamp (White)', price: 15, seller: 'Mark D.', condition: 'Good', category: 'Dorm', date: '5h ago', image: '/images/desk_lamp.png' },
  { id: 3, title: 'Biology 101 Midterm Notes (A+ Grade)', price: 10, seller: 'Emily R.', condition: 'Digital', category: 'Notes', date: '1d ago', image: '/images/biology_notes.png' },
  { id: 4, title: 'Mini Fridge (Perfect for dorms)', price: 60, seller: 'James K.', condition: 'Fair', category: 'Appliances', date: '2d ago', image: '/images/mini_fridge.png' },
  { id: 5, title: 'Intro to Python Textbook', price: 30, seller: 'Alex V.', condition: 'Good', category: 'Books', date: '3d ago', image: '/images/python_book.png' },
];

export default function MarketplacePage() {
  const [listings, setListings] = useState(initialListings);
  const [filter, setFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', price: '', condition: 'Good', category: 'Books' });
  
  const filtered = filter === 'All' ? listings : listings.filter(i => i.category === filter);

  const handlePost = (e) => {
    e.preventDefault();
    const post = {
      id: Date.now(),
      title: newItem.title,
      price: Number(newItem.price),
      seller: 'You',
      condition: newItem.condition,
      category: newItem.category,
      date: 'Just now',
    };
    setListings([post, ...listings]);
    setShowModal(false);
    setNewItem({ title: '', price: '', condition: 'Good', category: 'Books' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header Area */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-8 shadow-xl shadow-indigo-500/20 text-white flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 w-full md:w-auto">
          <h1 className="text-3xl font-black flex items-center gap-3">
            Campus Marketplace <ShoppingBag className="w-8 h-8 text-amber-300" />
          </h1>
          <p className="text-indigo-100 font-medium mt-2">Buy, sell, and trade safely with verified students.</p>
          
          <div className="mt-6 flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-xl p-2 max-w-md w-full border border-white/30 focus-within:ring-2 focus-within:ring-white/50 transition-all">
            <Search className="w-5 h-5 text-indigo-100 ml-2" />
            <input 
              type="text" 
              placeholder="Search textbooks, furniture, notes..." 
              className="bg-transparent border-none outline-none text-white placeholder:text-indigo-200 w-full font-medium"
            />
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 w-full md:w-64 shrink-0 shadow-inner relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span className="font-bold">Verified Trade</span>
          </div>
          <p className="text-xs text-indigo-100 font-medium leading-relaxed">Only users with an active student email can post or buy items. Meet in public campus areas.</p>
        </div>
      </div>

      {/* Filters & Content */}
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Sidebar Categories */}
        <div className="w-full md:w-64 shrink-0 space-y-2">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 px-2 flex items-center gap-2">
            <Filter className="w-4 h-4" /> Categories
          </h3>
          {['All', 'Books', 'Notes', 'Dorm', 'Appliances', 'Electronics'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-all border ${filter === cat ? 'bg-white border-indigo-200 text-indigo-600 shadow-sm' : 'border-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
            >
              {cat}
              {cat === 'All' && <span className="float-right bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md text-xs">{listings.length}</span>}
            </button>
          ))}
          
          <button onClick={() => setShowModal(true)} className="w-full mt-6 bg-gray-900 hover:bg-black text-white px-4 py-3 rounded-xl font-bold transition-colors shadow-lg shadow-gray-900/20 flex items-center justify-center gap-2">
            <Tag className="w-4 h-4" /> Post New Item
          </button>
        </div>

        {/* Listings Grid */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-white/80 backdrop-blur-md rounded-2xl border border-gray-100/50 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-100 transition-all overflow-hidden flex flex-col group"
              >
                {/* Image */}
                <div className="h-40 bg-gray-100 relative w-full overflow-hidden">
                  {item.image ? (
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-100" />
                      <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
                    </>
                  )}
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-gray-900 shadow-sm flex items-center gap-1 z-10">
                    {item.condition}
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <h3 className="font-bold text-gray-900 leading-tight group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                    <span className="text-xl font-black text-emerald-600">${item.price}</span>
                  </div>
                  
                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-[10px]">
                        {item.seller[0]}
                      </div>
                      <span className="text-xs font-bold text-gray-500">{item.seller} · <span className="font-medium text-gray-400">{item.date}</span></span>
                    </div>
                    
                    <button className="text-indigo-500 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 p-1.5 rounded-lg transition-colors" title="Message Seller">
                      <MessageCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
            
            {filtered.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-400">
                <AlertCircle className="w-12 h-12 text-gray-200 mb-4" />
                <p className="font-bold text-lg">No items found.</p>
                <p className="text-sm">Try changing your category filter.</p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative"
            >
              <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 bg-gray-100 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
              
              <h2 className="text-2xl font-black text-gray-900 mb-6">Post New Item</h2>
              
              <form onSubmit={handlePost} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                  <input required type="text" value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" placeholder="e.g., Graphing Calculator" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Price ($)</label>
                    <input required type="number" min="0" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" placeholder="e.g., 25" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Condition</label>
                    <select value={newItem.condition} onChange={e => setNewItem({...newItem, condition: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 font-medium bg-white">
                      {['New', 'Like New', 'Good', 'Fair', 'Digital'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                  <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 font-medium bg-white">
                    {['Books', 'Notes', 'Dorm', 'Appliances', 'Electronics'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                
                <button type="submit" className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-indigo-500/30">
                  Publish Listing
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
