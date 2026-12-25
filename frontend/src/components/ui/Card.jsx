import React from 'react';

/**
 * Glassmorphism card — translucent panel over the aurora background.
 * Used by every page; upgrading this upgrades the whole app.
 */
export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`
        relative rounded-2xl border border-sg-border
        bg-sg-panel/70 backdrop-blur-xl
        bg-panel-glass shadow-card
        transition-colors duration-200
        hover:border-sg-border-2
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children }) {
  return (
    <div className={`flex items-center justify-between px-5 py-3.5 border-b border-sg-border/80 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ className = '', children }) {
  return (
    <h3 className={`text-[11px] font-semibold uppercase tracking-[0.14em] text-sg-muted ${className}`}>
      {children}
    </h3>
  );
}

export function CardBody({ className = '', children }) {
  return (
    <div className={`p-5 ${className}`}>
      {children}
    </div>
  );
}
