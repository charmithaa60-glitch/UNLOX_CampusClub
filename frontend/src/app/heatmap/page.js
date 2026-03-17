'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, Coffee, Book, Beaker, Users, ArrowUpRight, Search, Navigation, X } from 'lucide-react';
import { useState } from 'react';

const locations = [
  { id: 1, name: 'Main Library', type: 'Study', icon: Book, activity: 'High', color: 'bg-red-500', pos: 'top-10 left-[20%]', desc: 'Silent study floors are completely full.', route: 'Head North from the Quad, enter through the South doors.' },
  { id: 2, name: 'Student Union Cafeteria', type: 'Social', icon: Coffee, activity: 'High', color: 'bg-red-500', pos: 'bottom-[30%] left-[30%]', desc: 'It is lunch hour, extremely crowded.', route: 'Located on the ground floor of the Student Union building.' },
  { id: 3, name: 'Science Labs B', type: 'Academic', icon: Beaker, activity: 'Medium', color: 'bg-amber-500', pos: 'top-[40%] right-[25%]', desc: 'Moderate activity, mainly 2nd-year students.', route: 'Take the West elevator to the 3rd floor, room B340.' },
  { id: 4, name: 'Quad Grass Area', type: 'Social', icon: Users, activity: 'Low', color: 'bg-emerald-500', pos: 'bottom-20 right-[40%]', desc: 'Plenty of space, great weather for sitting outside.', route: 'Central campus outdoor area.' },
  { id: 5, name: 'Engineering Study Rooms', type: 'Study', icon: ArrowUpRight, activity: 'Low', color: 'bg-emerald-500', pos: 'top-20 right-[15%]', desc: 'Several empty rooms available right now.', route: 'Engineering Building North Wing, 2nd floor corridor.' }
];

export default function HeatmapPage() {
  const [activeId, setActiveId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLocations = locations.filter(loc => 
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    loc.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
            Campus Live Heatmap <Map className="w-8 h-8 text-indigo-600" />
          </h1>
          <p className="text-gray-500 font-medium mt-2 max-w-lg">
            Find the perfect study spot or avoid the lunch rush. Real-time activity density estimations based on campus Wi-Fi usage.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500" /> <span className="text-sm font-bold text-gray-600">Low</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500" /> <span className="text-sm font-bold text-gray-600">Medium</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" /> <span className="text-sm font-bold text-gray-600">Busy</span></div>
        </div>
      </div>

      {/* FEATURE 8: INDOOR NAVIGATION SEARCH */}
      <div className="bg-white rounded-2xl p-2 shadow-sm border border-gray-200 flex items-center gap-3">
        <Search className="w-5 h-5 text-gray-400 ml-3" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for a building, lab, or study room to get directions..."
          className="flex-1 bg-transparent py-2 outline-none text-gray-700 font-medium"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="p-2 text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive Map Area (Mock GUI) */}
        <div className="col-span-1 lg:col-span-2 relative h-[600px] bg-indigo-50/50 rounded-3xl border-2 border-dashed border-indigo-200 overflow-hidden shadow-[inset_0_4px_24px_rgba(0,0,0,0.02)]">
          
          {/* Decorative Map BG Elements */}
          <div className="absolute inset-x-10 top-20 bottom-20 border-[8px] border-white/40 rounded-[4rem] pointer-events-none" />
          <div className="absolute inset-x-32 top-32 bottom-32 border-[4px] border-white/30 rounded-[3rem] pointer-events-none" />
          <p className="absolute bottom-6 left-6 font-black text-indigo-900/10 text-6xl pointer-events-none">NORTH CAMPUS</p>
          
          {/* Pulse points */}
          {filteredLocations.map((loc) => (
            <div 
              key={loc.id}
              onClick={() => setActiveId(loc.id)}
              className={`absolute ${loc.pos} w-16 h-16 -ml-8 -mt-8 cursor-pointer flex items-center justify-center group`}
            >
              {/* Outer Ping */}
              <div className={`absolute inset-0 rounded-full ${loc.color} opacity-30 animate-ping duration-1000`} />
              {/* Solid Core */}
              <motion.div 
                whileHover={{ scale: 1.2 }}
                className={`w-10 h-10 rounded-full ${loc.color} flex items-center justify-center shadow-lg relative z-10 ${activeId===loc.id ? 'ring-4 ring-white shadow-xl scale-110' : ''}`}
              >
                <loc.icon className="w-5 h-5 text-white" />
              </motion.div>
              {/* Label */}
              <div className="absolute top-full mt-2 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded w-max opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                {loc.name}
              </div>
            </div>
          ))}
        </div>

        {/* Location Details Sidebar */}
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {locations.map((loc) => (
              <motion.div
                key={loc.id}
                layout
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                onClick={() => setActiveId(loc.id)}
                className={`bg-white rounded-2xl p-5 border-2 transition-all cursor-pointer shadow-sm ${activeId === loc.id ? 'border-indigo-500 shadow-indigo-500/20' : 'border-transparent hover:border-gray-200'}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-indigo-600">{loc.name}</h3>
                    <p className="text-xs font-semibold text-gray-400 mt-0.5">{loc.type}</p>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${loc.color} shadow-sm`} />
                </div>
                
                {activeId === loc.id && (
                  <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} className="pt-4 mt-4 border-t border-gray-100">
                    <p className="text-sm font-bold text-gray-700 mb-1">Status: <span className={loc.activity === 'High' ? 'text-red-500' : loc.activity === 'Medium' ? 'text-amber-500' : 'text-emerald-500'}>{loc.activity} Traffic</span></p>
                    <p className="text-sm text-gray-600 leading-relaxed max-w-sm mb-4">{loc.desc}</p>
                    
                    {/* FEATURE 8: TEXT DIRECTIONS */}
                    <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100">
                      <p className="text-xs font-bold text-indigo-900 flex items-center gap-1.5 mb-1.5">
                        <Navigation className="w-3.5 h-3.5 text-indigo-600" /> Navigation Directions
                      </p>
                      <p className="text-sm text-indigo-800 font-medium">
                        {loc.route}
                      </p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
