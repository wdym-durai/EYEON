import React, { useState, useEffect } from 'react';
import Icon from './ui/Icons';
import Button from './ui/Button';

const PAGE_TITLES = {
  overview:  'Overview',
  monitor:   'Live Monitor',
  incidents: 'Incident Center',
  simulator: 'Activity Simulator',
  analytics: 'Analytics',
  evidence:  'Evidence Vault',
  health:    'System Health',
};

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="text-xs font-mono text-sg-muted tabular-nums">
      {now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      {' · '}
      {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
}

export default function TopHeader({ activePage, backendMode, onSearch, onOpenPalette, openCount = 0 }) {
  return (
    <header className="h-[60px] bg-sg-panel/60 backdrop-blur-xl border-b border-sg-border flex items-center gap-4 px-5 flex-shrink-0">

      {/* Page title */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <h1 className="text-sm font-semibold text-sg-text truncate tracking-tight">
          {PAGE_TITLES[activePage] ?? activePage}
        </h1>
        <span className="text-sg-subtle">/</span>
        <span className="text-xs text-sg-muted hidden sm:inline tracking-wide">EYE ON · Incident Intelligence</span>
      </div>

      {/* Search trigger */}
      <button
        onClick={onOpenPalette}
        className="hidden md:flex items-center gap-2 bg-sg-dark/60 border border-sg-border rounded-xl px-3.5 py-1.5 text-xs text-sg-muted hover:border-sg-border-2 hover:text-sg-text hover:shadow-inner-glow transition-all duration-150 w-48 backdrop-blur-sm"
      >
        <Icon name="search" className="w-3.5 h-3.5" />
        <span className="flex-1 text-left">Search...</span>
        <kbd className="text-sg-subtle text-[10px] border border-sg-border rounded px-1.5 py-0.5 font-mono">⌘K</kbd>
      </button>

      {/* Clock */}
      <Clock />

      {/* LIVE dot */}
      <div className="flex items-center gap-1.5">
        <span className="live-dot w-2 h-2 rounded-full bg-red-500 inline-block" />
        <span className="text-xs font-semibold text-red-400 uppercase tracking-widest">Live</span>
      </div>

      {/* Alerts badge */}
      {openCount > 0 && (
        <button className="relative text-sg-muted hover:text-sg-text transition-colors">
          <Icon name="bell" className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
            {openCount > 9 ? '9+' : openCount}
          </span>
        </button>
      )}

      {/* Mode badge */}
      <span className="hidden sm:inline text-[11px] font-mono px-2.5 py-1 rounded-full border border-sg-border-2 bg-sg-dark/60 text-sg-muted backdrop-blur-sm">
        {backendMode === 'connecting...' ? 'CONNECTING' : backendMode.toUpperCase()}
      </span>

      {/* Prototype badge */}
      <span className="text-[11px] font-mono px-2.5 py-1 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-300 backdrop-blur-sm">
        PROTOTYPE
      </span>

      {/* Operator */}
      <button className="text-sg-muted hover:text-sg-text transition-colors">
        <Icon name="user" className="w-4 h-4" />
      </button>
    </header>
  );
}
