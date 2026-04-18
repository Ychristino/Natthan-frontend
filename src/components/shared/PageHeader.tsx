import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-6 gap-3">
      <div className="flex items-start gap-3">
        <div className="w-1 self-stretch bg-copper-500 rounded-full mt-1" />
        <div>
          <h1 className="font-display text-2xl font-bold text-trail-900 tracking-wide uppercase">
            {title}
          </h1>
          {subtitle && <p className="text-trail-500 text-sm mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex-shrink-0 sm:ml-auto">{action}</div>}
    </div>
  );
}
