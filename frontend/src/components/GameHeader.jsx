import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { toggleMute } from '../store/preferencesSlice';
import { gameEngine } from '../engine/engineInstance';

export function GameHeader() {
  const dispatch = useDispatch();
  const difficulty = useSelector((state) => state.game.selectedDifficulty);
  const ropePosition = useSelector((state) => state.game.ropePosition);
  const winThreshold = useSelector((state) => state.game.winThreshold);
  const gameStatus = useSelector((state) => state.game.gameStatus);
  const isPaused = useSelector((state) => state.game.isPaused);
  const isMuted = useSelector((state) => state.preferences.isMuted);

  const markerPct = ((ropePosition + winThreshold) / (2 * winThreshold)) * 100;

  return (
    <header className="kt-arena-header tw-bg-white tw-border-b tw-border-slate-200 tw-px-3 tw-py-2 tw-flex tw-items-center tw-justify-between tw-gap-2 tw-shrink-0">
      <div className="tw-flex tw-items-center tw-gap-2">
        <span className="kt-display tw-font-bold tw-text-base sm:tw-text-lg tw-text-slate-900">
          Knowledge <span className="tw-text-blue-600">Tug</span>
        </span>
        <span className="tw-px-2.5 tw-py-0.5 tw-rounded-full tw-text-[11px] tw-font-extrabold tw-uppercase tw-bg-slate-100 tw-text-slate-700">
          {difficulty}
        </span>
      </div>

      {/* Live Rope Meter */}
      <div className="tw-hidden sm:tw-flex tw-items-center tw-gap-2 tw-flex-1 tw-max-w-xs">
        <span className="tw-text-[11px] tw-font-extrabold tw-text-blue-600">BLUE</span>
        <div className="tw-relative tw-flex-1 tw-h-3 tw-rounded-full tw-bg-gradient-to-r tw-from-blue-200 tw-via-slate-100 tw-to-red-200 tw-border tw-border-slate-300">
          <div
            className="tw-absolute tw-top-1/2 tw--translate-y-1/2 tw--translate-x-1/2 tw-w-4 tw-h-4 tw-rounded-full tw-bg-amber-500 tw-border-2 tw-border-white tw-shadow tw-transition-all tw-duration-300"
            style={{ left: `${markerPct}%` }}
            title={`Rope position: ${ropePosition}`}
          />
        </div>
        <span className="tw-text-[11px] tw-font-extrabold tw-text-red-600">RED</span>
      </div>

      <div className="tw-flex tw-items-center tw-gap-2">
        <button
          type="button"
          onClick={() => dispatch(toggleMute())}
          className="kt-touch-btn tw-p-2 tw-rounded-xl tw-border tw-border-slate-200 tw-bg-slate-50 tw-text-slate-700"
          aria-label={isMuted ? 'Unmute sounds' : 'Mute sounds'}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} className="tw-text-blue-600" />}
        </button>

        {(gameStatus === 'playing' || gameStatus === 'paused') && (
          <button
            type="button"
            onClick={() => (isPaused ? gameEngine.resumeGame() : gameEngine.pauseGame())}
            className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-1.5 tw-px-3.5 tw-py-1.5 tw-rounded-xl tw-bg-amber-500 hover:tw-bg-amber-400 tw-text-slate-950 tw-font-extrabold tw-text-sm tw-border-0 tw-shadow-sm"
          >
            {isPaused ? <Play size={16} fill="currentColor" /> : <Pause size={16} />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
        )}
      </div>
    </header>
  );
}
