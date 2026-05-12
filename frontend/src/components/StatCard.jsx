'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';

const StatCard = memo(({ icon, iconBg, label, value, subtitle }) => {
  return (
    <motion.div 
      whileHover={{ y: -4, scale: 1.02 }}
      className="glass-panel rounded-[2rem] p-5 relative overflow-hidden group cursor-default"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative flex items-start gap-4">
        <div className={`flex items-center justify-center w-12 h-12 rounded-2xl ${iconBg || 'bg-slate-100 dark:bg-white/5'} transition-all duration-300 group-hover:shadow-[0_0_15px_var(--primary-glow)]`}>
          <div className="group-hover:scale-110 transition-transform">{icon}</div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
          <p className="text-xl font-black text-foreground mt-1 truncate">{value}</p>
          {subtitle && <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-1 truncate">{subtitle}</p>}
        </div>
      </div>
    </motion.div>
  );
});

StatCard.displayName = 'StatCard';
export default StatCard;
