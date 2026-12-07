import React, { useState } from 'react';
import { Play, RotateCcw, Home, PauseCircle } from 'lucide-react';

export function PauseModal({ isOpen, onResume, onRestart, onQuitHome }) {
  const [confirmingRestart, setConfirmingRestart] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="tw-fixed tw-inset-0 tw-z-50 tw-bg-slate-950/65 tw-backdrop-blur-sm tw-flex tw-items-center tw-justify-center tw-p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="tw-w-full tw-max-w-md tw-rounded-3xl tw-bg-white tw-p-6 tw-shadow-2xl tw-border-2 tw-border-slate-200 text-center">
        <div className="tw-inline-flex tw-items-center tw-justify-center tw-w-14 tw-h-14 tw-rounded-2xl tw-bg-amber-100 tw-text-amber-600 tw-mb-3">
          <PauseCircle size={32} />
        </div>

        <h2 id="pause-modal-title" className="kt-display tw-text-3xl tw-font-bold tw-text-slate-900 tw-mb-1">
          PAUSED
        </h2>
        <p className="tw-text-sm tw-font-semibold tw-text-slate-600 tw-mb-5">
          Both timers and the tug-of-war arena are frozen. Ready to continue?
        </p>

        {confirmingRestart ? (
          <div className="tw-rounded-2xl tw-bg-amber-50 tw-border tw-border-amber-200 tw-p-4">
            <p className="tw-font-extrabold tw-text-slate-900 tw-text-sm tw-mb-3">
              Restart this match from zero? All current pulls and question progress will reset.
            </p>
            <div className="tw-flex tw-gap-2">
              <button
                type="button"
                onClick={() => setConfirmingRestart(false)}
                className="kt-touch-btn tw-flex-1 tw-py-2.5 tw-rounded-xl tw-bg-white tw-border tw-border-slate-300 tw-font-bold tw-text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingRestart(false);
                  onRestart();
                }}
                className="kt-touch-btn tw-flex-1 tw-py-2.5 tw-rounded-xl tw-bg-rose-600 tw-text-white tw-font-extrabold tw-border-0"
              >
                Yes, Restart
              </button>
            </div>
          </div>
        ) : (
          <div className="tw-flex tw-flex-col tw-gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="kt-touch-btn tw-w-full tw-py-3 tw-rounded-xl tw-bg-emerald-600 hover:tw-bg-emerald-700 tw-text-white tw-font-extrabold tw-text-base tw-border-0 tw-inline-flex tw-items-center tw-justify-center tw-gap-2"
            >
              <Play size={18} fill="currentColor" />
              <span>RESUME MATCH</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmingRestart(true)}
              className="kt-touch-btn tw-w-full tw-py-3 tw-rounded-xl tw-bg-amber-100 hover:tw-bg-amber-200 tw-text-amber-950 tw-font-extrabold tw-text-base tw-border tw-border-amber-300 tw-inline-flex tw-items-center tw-justify-center tw-gap-2"
            >
              <RotateCcw size={18} />
              <span>RESTART MATCH</span>
            </button>

            <button
              type="button"
              onClick={onQuitHome}
              className="kt-touch-btn tw-w-full tw-py-2.5 tw-rounded-xl tw-bg-slate-100 hover:tw-bg-slate-200 tw-text-slate-700 tw-font-bold tw-text-sm tw-border-0 tw-inline-flex tw-items-center tw-justify-center tw-gap-2"
            >
              <Home size={16} />
              <span>Back to Home</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
