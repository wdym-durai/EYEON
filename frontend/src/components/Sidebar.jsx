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
    <aside className={`flex-shrink-0 h-screen bg-sg-panel border-r border-sg-border flex flex-col transition-all duration-200 ${collapsed ? 'w-14' : 'w-56'}`}>

      {/* EYE ON Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-sg-border min-h-[60px]">
        {/* Eye icon mark */}
        <div className="w-7 h-7 rounded-lg bg-cyan-600 flex items-center justify-center flex-shrink-0 shadow-glow-cyan flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="white" strokeWidth="2">
            <ellipse cx="12" cy="12" rx="9" ry="6" />
            <circle cx="12" cy="12" r="2.5" fill="white" stroke="none" />
          </svg>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-sm font-bold text-white leading-tight tracking-widest">EYE ON</div>
            <div className="text-xs text-sg-muted leading-tight">Incident Intelligence</div>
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
                w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all duration-100
                ${active
                  ? 'bg-cyan-600/10 text-cyan-400 border-r-2 border-r-cyan-500'
                  : 'text-sg-muted hover:text-sg-text hover:bg-sg-hover border-r-2 border-r-transparent'}
              `}
            >
              <Icon name={item.icon} className="w-4 h-4 flex-shrink-0" />
              {!collapsed && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}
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
