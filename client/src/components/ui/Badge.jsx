import React from 'react';

const variants = {
  amber:   'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30',
  success: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30',
  blue:    'bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30',
  red:     'bg-red-500/15 text-red-400 ring-1 ring-red-500/30',
  slate:   'bg-slate-700/60 text-slate-300 ring-1 ring-slate-600/50',
  purple:  'bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30',
};

const Badge = ({ children, variant = 'slate', className = '' }) => (
  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${variants[variant]} ${className}`}>
    {children}
  </span>
);

export default Badge;
