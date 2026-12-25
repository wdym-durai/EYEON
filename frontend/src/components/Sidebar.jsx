import React, { useState } from 'react';
import Icon from './ui/Icons';

const NAV = [
  { id: 'overview',    label: 'Overview',          icon: 'home'      },
  { id: 'monitor',     label: 'Live Monitor',       icon: 'monitor'   },
  { id: 'incidents',   label: 'Incident Center',    icon: 'incidents' },
  { id: 'simulator',   label: 'Activity Simulator', icon: 'simulator' },
  { id: 'analytics',   label: 'Analytics',          icon: 'analytics' },
  { id: 'evidence',    label: 'Evidence Vault',     icon: 'evidence'  },
  { id: 'health',      label: 'System Health',      icon: 'health'    },
];

export default function Sidebar({ activePage, onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`flex-shrink-0 h-screen bg-sg-panel/60 backdrop-blur-xl border-r border-sg-border flex flex-col transition-all duration-200 ${collapsed ? 'w-14' : 'w-56'}`}>

      {/* EYE ON Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-sg-border/80 min-h-[60px]">
        {/* Eye icon mark — electric gradient */}
        <div className="w-8 h-8 rounded-xl bg-accent-grad flex items-center justify-center flex-shrink-0 shadow-glow-cyan">
          <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="white" strokeWidth="2">
            <ellipse cx="12" cy="12" rx="9" ry="6" />
            <circle cx="12" cy="12" r="2.5" fill="white" stroke="none" />
          </svg>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-sm font-bold text-white leading-tight tracking-[0.2em]">EYE ON</div>
            <div className="text-[11px] text-sg-muted leading-tight tracking-wide">Incident Intelligence</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {NAV.map(item => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
              className={`
                w-full flex items-center gap-3 mx-0.5 px-4 py-2.5 mb-0.5 rounded-xl text-left transition-all duration-150
                ${active
                  ? 'bg-cyan-500/12 text-cyan-300 border border-cyan-500/25 shadow-inner-glow'
                  : 'text-sg-muted hover:text-sg-text hover:bg-sg-hover/70 border border-transparent'}
              `}
            >
              <Icon name={item.icon} className={`w-4 h-4 flex-shrink-0 transition-colors ${active ? 'text-cyan-300' : ''}`} />
              {!collapsed && (
                <span className={`text-sm truncate ${active ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
              )}
              {active && !collapsed && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-glow-cyan" />}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="flex items-center justify-center p-3 border-t border-sg-border text-sg-muted hover:text-sg-text transition-colors"
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} className="w-4 h-4" />
      </button>
    </aside>
  );
}
