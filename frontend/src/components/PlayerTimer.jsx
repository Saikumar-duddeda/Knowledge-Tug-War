import React from 'react';
import { Clock } from 'lucide-react';

export function PlayerTimer({ remaining, total, team }) {
  const safeTotal = Math.max(1, total || 20);
  const pct = Math.max(0, Math.min(100, (remaining / safeTotal) * 100));

  let barColor = team === 'blue' ? 'tw-bg-blue-600' : 'tw-bg-red-600';
  let textColor = 'tw-text-slate-700';

  if (remaining <= 4) {
    barColor = 'tw-bg-rose-600';
    textColor = 'tw-text-rose-700';
  } else if (remaining <= 8) {
    barColor = 'tw-bg-amber-500';
    textColor = 'tw-text-amber-700';
  }

  return (
    <div className="tw-w-full" role="timer" aria-label={`${remaining} seconds remaining`}>
      <div className="tw-flex tw-items-center tw-justify-between tw-text-xs tw-font-extrabold tw-mb-1">
        <span className={`tw-inline-flex tw-items-center tw-gap-1 ${textColor}`}>
          <Clock size={13} />
          <span>Time Left</span>
        </span>
        <span className={`tw-tabular-nums ${textColor}`}>{remaining}s</span>
      </div>
      <div className="tw-w-full tw-h-2 tw-rounded-full tw-bg-slate-200 tw-overflow-hidden">
        <div
          className={`tw-h-full tw-rounded-full tw-transition-all tw-duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
