import React from 'react';
import Icon from './Icons';

const TYPE_STYLES = {
  success: 'border-emerald-500/30 bg-emerald-950/70 text-emerald-200',
  warning: 'border-amber-500/30   bg-amber-950/70   text-amber-200',
  error:   'border-red-500/40     bg-red-950/70     text-red-200',
  info:    'border-cyan-500/30    bg-cyan-950/70    text-cyan-200',
};
const TYPE_ICONS = {
  success: 'check', warning: 'bolt', error: 'xmark', info: 'info',
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-80 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id}
          className={`toast-enter flex items-start gap-3 px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-elevated text-sm pointer-events-auto ${TYPE_STYLES[t.type] ?? TYPE_STYLES.info}`}
        >
          <Icon name={TYPE_ICONS[t.type] ?? 'info'} className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="flex-1 leading-snug">{t.message}</span>
          <button onClick={() => onDismiss(t.id)} className="opacity-50 hover:opacity-100 flex-shrink-0">
            <Icon name="xmark" className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
