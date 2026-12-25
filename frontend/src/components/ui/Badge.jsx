import React from 'react';

const VARIANTS = {
  critical:  'bg-red-500/10    text-red-300     border-red-500/30     border-l-2 border-l-red-400/70',
  high:      'bg-orange-500/10 text-orange-300  border-orange-500/30  border-l-2 border-l-orange-400/70',
  medium:    'bg-amber-500/10  text-amber-300   border-amber-500/30   border-l-2 border-l-amber-400/70',
  low:       'bg-blue-500/10   text-blue-300    border-blue-500/30    border-l-2 border-l-blue-400/70',
  open:      'bg-orange-500/10 text-orange-300  border-orange-500/30',
  verified:  'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  dismissed: 'bg-slate-500/10  text-slate-400   border-slate-500/30',
  review:    'bg-violet-500/10 text-violet-300  border-violet-500/30',
  ring:      'bg-blue-500/10   text-blue-300    border-blue-500/40',
  sim:       'bg-slate-500/10  text-slate-400   border-slate-600/40',
  demo:      'bg-cyan-500/10   text-cyan-300    border-cyan-500/30',
  mock:      'bg-yellow-500/10 text-yellow-300  border-yellow-500/30',
};

export default function Badge({ variant = 'low', children, className = '' }) {
  const cls = VARIANTS[variant.toLowerCase()] ?? VARIANTS.low;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-medium tracking-wide backdrop-blur-sm ${cls} ${className}`}>
      {children}
    </span>
  );
}
