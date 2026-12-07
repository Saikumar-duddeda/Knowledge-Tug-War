import React from 'react';
import { Clock, Award, CheckCircle2, Zap } from 'lucide-react';
import { AvatarBadge } from '../utils/avatars';

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export function ResultStatistics({
  player1,
  player2,
  player1CorrectCount,
  player2CorrectCount,
  player1PullCount,
  player2PullCount,
  player1Answers,
  player2Answers,
  difficulty,
  durationSec,
  winner,
}) {
  const p1Total = player1Answers.length;
  const p2Total = player2Answers.length;
  const p1Acc = p1Total > 0 ? Math.round((player1CorrectCount / p1Total) * 100) : 0;
  const p2Acc = p2Total > 0 ? Math.round((player2CorrectCount / p2Total) * 100) : 0;

  return (
    <div>
      {/* Match Summary Pills */}
      <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-center tw-gap-3 tw-mb-5">
        <div className="tw-inline-flex tw-items-center tw-gap-2 tw-px-4 tw-py-2 tw-rounded-xl tw-bg-white tw-border tw-border-slate-200 tw-font-extrabold tw-text-sm tw-text-slate-700">
          <Award size={18} className="tw-text-amber-500" />
          <span className="tw-uppercase">Difficulty: {difficulty}</span>
        </div>
        <div className="tw-inline-flex tw-items-center tw-gap-2 tw-px-4 tw-py-2 tw-rounded-xl tw-bg-white tw-border tw-border-slate-200 tw-font-extrabold tw-text-sm tw-text-slate-700">
          <Clock size={18} className="tw-text-blue-600" />
          <span>Duration: {formatDuration(durationSec)}</span>
        </div>
      </div>

      {/* Player Stat Cards */}
      <div className="row g-4">
        <div className="col-md-6">
          <div
            className={`tw-rounded-3xl tw-bg-white tw-p-5 tw-border-2 tw-shadow-md ${
              winner === 'player1' ? 'tw-border-blue-600 tw-ring-4 tw-ring-blue-100' : 'tw-border-blue-200'
            }`}
          >
            <div className="tw-flex tw-items-center tw-justify-between tw-mb-4">
              <div className="tw-flex tw-items-center tw-gap-3">
                <AvatarBadge avatar={player1.avatar} team="blue" size={48} />
                <div>
                  <span className="tw-text-xs tw-font-extrabold tw-text-blue-600 tw-uppercase">
                    Blue Team
                  </span>
                  <h2 className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900 tw-mb-0">
                    {player1.name}
                  </h2>
                </div>
              </div>
              {winner === 'player1' && (
                <span className="tw-px-3 tw-py-1 tw-rounded-full tw-bg-amber-400 tw-text-slate-950 tw-font-extrabold tw-text-xs">
                  WINNER
                </span>
              )}
            </div>

            <div className="tw-grid tw-grid-cols-3 tw-gap-2 tw-text-center">
              <div className="tw-rounded-2xl tw-bg-blue-50 tw-p-3">
                <div className="tw-text-xs tw-font-bold tw-text-slate-600 tw-mb-1">
                  <CheckCircle2 size={14} className="tw-inline tw-mr-1 tw-text-emerald-600" />
                  Correct
                </div>
                <div className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900">
                  {player1CorrectCount}
                </div>
              </div>
              <div className="tw-rounded-2xl tw-bg-blue-50 tw-p-3">
                <div className="tw-text-xs tw-font-bold tw-text-slate-600 tw-mb-1">
                  <Zap size={14} className="tw-inline tw-mr-1 tw-text-amber-500" />
                  Pull Steps
                </div>
                <div className="kt-display tw-text-2xl tw-font-bold tw-text-blue-700">
                  {player1PullCount}
                </div>
              </div>
              <div className="tw-rounded-2xl tw-bg-blue-50 tw-p-3">
                <div className="tw-text-xs tw-font-bold tw-text-slate-600 tw-mb-1">Accuracy</div>
                <div className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900">
                  {p1Acc}%
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div
            className={`tw-rounded-3xl tw-bg-white tw-p-5 tw-border-2 tw-shadow-md ${
              winner === 'player2' ? 'tw-border-red-600 tw-ring-4 tw-ring-red-100' : 'tw-border-red-200'
            }`}
          >
            <div className="tw-flex tw-items-center tw-justify-between tw-mb-4">
              <div className="tw-flex tw-items-center tw-gap-3">
                <AvatarBadge avatar={player2.avatar} team="red" size={48} />
                <div>
                  <span className="tw-text-xs tw-font-extrabold tw-text-red-600 tw-uppercase">
                    Red Team
                  </span>
                  <h2 className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900 tw-mb-0">
                    {player2.name}
                  </h2>
                </div>
              </div>
              {winner === 'player2' && (
                <span className="tw-px-3 tw-py-1 tw-rounded-full tw-bg-amber-400 tw-text-slate-950 tw-font-extrabold tw-text-xs">
                  WINNER
                </span>
              )}
            </div>

            <div className="tw-grid tw-grid-cols-3 tw-gap-2 tw-text-center">
              <div className="tw-rounded-2xl tw-bg-red-50 tw-p-3">
                <div className="tw-text-xs tw-font-bold tw-text-slate-600 tw-mb-1">
                  <CheckCircle2 size={14} className="tw-inline tw-mr-1 tw-text-emerald-600" />
                  Correct
                </div>
                <div className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900">
                  {player2CorrectCount}
                </div>
              </div>
              <div className="tw-rounded-2xl tw-bg-red-50 tw-p-3">
                <div className="tw-text-xs tw-font-bold tw-text-slate-600 tw-mb-1">
                  <Zap size={14} className="tw-inline tw-mr-1 tw-text-amber-500" />
                  Pull Steps
                </div>
                <div className="kt-display tw-text-2xl tw-font-bold tw-text-red-700">
                  {player2PullCount}
                </div>
              </div>
              <div className="tw-rounded-2xl tw-bg-red-50 tw-p-3">
                <div className="tw-text-xs tw-font-bold tw-text-slate-600 tw-mb-1">Accuracy</div>
                <div className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900">
                  {p2Acc}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
