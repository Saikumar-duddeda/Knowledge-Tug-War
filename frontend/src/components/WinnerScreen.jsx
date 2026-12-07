import React from 'react';
import { Trophy, Sparkles } from 'lucide-react';
import { AvatarBadge } from '../utils/avatars';

export function WinnerScreen({ winner, winReason, player1, player2 }) {
  const isDraw = winner === 'draw';
  const winnerProfile = winner === 'player1' ? player1 : player2;
  const winnerTeam = winner === 'player1' ? 'blue' : 'red';

  const bannerTitle = isDraw
    ? "IT'S A TIE!"
    : `${(winnerProfile?.name || 'CHAMPION').toUpperCase()} WINS!`;

  const subtitle = isDraw
    ? 'Both teams finished dead even after exhausting the entire question pool!'
    : winReason === 'questions_exhausted'
      ? 'All questions were answered—victory decided by final rope lead!'
      : 'Pulled the rope across the opponent’s losing boundary!';

  return (
    <div className="tw-text-center tw-mb-6">
      <div className="tw-mb-3">
        <div className="kt-float-slow tw-inline-flex tw-items-center tw-justify-center tw-w-24 tw-h-24 tw-rounded-3xl tw-bg-gradient-to-br tw-from-amber-300 tw-to-amber-500 tw-text-slate-950 tw-shadow-xl tw-border-4 tw-border-white">
          <Trophy size={48} strokeWidth={2.2} />
        </div>
      </div>

      <div className="tw-mb-2">
        <span className="tw-inline-flex tw-items-center tw-gap-1.5 tw-px-4 tw-py-1 tw-rounded-full tw-bg-amber-100 tw-text-amber-900 tw-font-extrabold tw-text-xs tw-uppercase tw-tracking-widest">
          <Sparkles size={14} />
          <span>CONGRATULATIONS!</span>
        </span>
      </div>

      <h1 className="kt-display tw-text-4xl sm:tw-text-5xl tw-font-bold tw-text-slate-900 tw-mb-2">
        {bannerTitle}
      </h1>
      <p className="tw-text-slate-600 tw-font-bold tw-text-base tw-mb-5">{subtitle}</p>

      {!isDraw ? (
        <div className="tw-inline-flex tw-items-center tw-gap-3 tw-px-5 tw-py-3 tw-rounded-2xl tw-bg-white tw-border-2 tw-border-amber-300 tw-shadow-md">
          <AvatarBadge avatar={winnerProfile.avatar} team={winnerTeam} size={56} />
          <div className="tw-text-left">
            <div className="tw-text-xs tw-font-extrabold tw-uppercase tw-text-slate-500">
              {winnerTeam === 'blue' ? 'Blue Team Champion' : 'Red Team Champion'}
            </div>
            <div className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900">
              {winnerProfile.name}
            </div>
          </div>
        </div>
      ) : (
        <div className="tw-inline-flex tw-items-center tw-gap-4 tw-px-5 tw-py-3 tw-rounded-2xl tw-bg-white tw-border-2 tw-border-slate-200 tw-shadow-md">
          <AvatarBadge avatar={player1.avatar} team="blue" size={48} />
          <span className="kt-display tw-font-bold tw-text-slate-400">VS</span>
          <AvatarBadge avatar={player2.avatar} team="red" size={48} />
        </div>
      )}
    </div>
  );
}
