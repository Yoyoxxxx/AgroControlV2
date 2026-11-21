import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon?: ReactNode;
  accent?: 'emerald' | 'blue' | 'amber' | 'violet';
}

const accentStyles = {
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-500/15',
  blue: 'bg-sky-50 text-sky-600 ring-sky-500/15',
  amber: 'bg-amber-50 text-amber-600 ring-amber-500/15',
  violet: 'bg-violet-50 text-violet-600 ring-violet-500/15',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent = 'emerald',
}: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-2 tracking-tight truncate">
            {value}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-medium">{subtitle}</p>
        </div>
        {icon && (
          <div
            className={`w-11 h-11 rounded-xl ring-1 flex items-center justify-center shrink-0 ${accentStyles[accent]}`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
