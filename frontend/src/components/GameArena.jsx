import React from 'react';
import { useSelector } from 'react-redux';
import { TugGame } from '../game/TugGame';

export function GameArena() {
  const player1Name = useSelector((state) => state.game.player1.name) || 'Player 1';
  const player2Name = useSelector((state) => state.game.player2.name) || 'Player 2';
  const ropePosition = useSelector((state) => state.game.ropePosition);
  const winThreshold = useSelector((state) => state.game.winThreshold);

  const p1Remaining = Math.max(0, winThreshold + ropePosition);
  const p2Remaining = Math.max(0, winThreshold - ropePosition);

  return (
    <div className="tw-flex tw-flex-col tw-h-full tw-min-h-0 tw-gap-1.5">
      {/* Arena Status Banner */}
      <div className="kt-arena-status tw-bg-white tw-rounded-xl tw-border tw-border-slate-200 tw-px-2.5 tw-py-1 tw-flex tw-items-center tw-justify-between tw-gap-1.5 tw-text-[11px] sm:tw-text-xs tw-font-extrabold tw-shrink-0">
        <span className="tw-text-blue-600 tw-truncate">
          {player1Name}: {p1Remaining} left
        </span>
        <span className="tw-px-2 tw-py-0.5 tw-rounded-md tw-bg-amber-100 tw-text-amber-900 tw-shrink-0">
          Rope: {ropePosition === 0 ? 'CENTER' : ropePosition < 0 ? `← ${Math.abs(ropePosition)}` : `${ropePosition} →`}
        </span>
        <span className="tw-text-red-600 tw-truncate">
          {player2Name}: {p2Remaining} left
        </span>
      </div>

      {/* Phaser 3 Tug-of-War Canvas */}
      <div className="tw-flex-1 tw-min-h-0">
        <TugGame />
      </div>
    </div>
  );
}
