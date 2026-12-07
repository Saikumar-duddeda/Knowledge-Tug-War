import React from 'react';
import { Trophy } from 'lucide-react';

export function Footer() {
  return (
    <footer className="tw-bg-slate-900 tw-text-slate-300 py-4 tw-border-t tw-border-slate-800">
      <div className="container-lg tw-flex tw-flex-col sm:tw-flex-row tw-items-center tw-justify-between tw-gap-3">
        <div className="tw-flex tw-items-center tw-gap-2">
          <Trophy size={18} className="tw-text-amber-400" />
          <span className="kt-display tw-font-bold tw-text-white">Knowledge Tug</span>
          <span className="tw-text-xs tw-text-slate-400">• Educational Multiplayer Platform</span>
        </div>
        <div className="tw-text-xs tw-text-slate-400 tw-text-center sm:tw-text-right">
          Built for shared-screen classroom & family learning — no login or personal data required.
        </div>
      </div>
    </footer>
  );
}
