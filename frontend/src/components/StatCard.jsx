'use client';

import { memo } from 'react';

const StatCard = memo(({ icon, iconBg, label, value, subtitle }) => {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-default group">
      <div className="flex items-start gap-4">
        <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${iconBg || 'bg-indigo-100'} transition-transform duration-200 group-hover:scale-110`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-lg font-bold text-gray-900 mt-0.5 truncate">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
});

export default StatCard;
