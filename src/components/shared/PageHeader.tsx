import type { ReactNode } from 'react';

interface PageHeaderProps {
  title:     string;
  subtitle?: string;
  action?:   ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-7 gap-4">
      <div className="flex items-center gap-4">
        {/* Accent stripe */}
        <div className="flex items-end gap-[3px] h-9 flex-shrink-0">
          <div className="w-[3px] h-9 rounded-full bg-copper-500" />
          <div className="w-[2px] h-6 rounded-full bg-copper-500/50" />
          <div className="w-[2px] h-3 rounded-full bg-copper-500/25" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-trail-900 tracking-[0.05em] uppercase leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-trail-400 text-sm mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
