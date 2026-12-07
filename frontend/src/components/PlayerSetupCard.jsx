import React from 'react';
import { AVATAR_OPTIONS, AvatarBadge } from '../utils/avatars';

export function PlayerSetupCard({
  playerNumber,
  team,
  name,
  avatar,
  error,
  onNameChange,
  onAvatarChange,
}) {
  const isBlue = team === 'blue';
  const theme = isBlue
    ? {
        border: 'tw-border-blue-300',
        headerBg: 'tw-bg-blue-600',
        badge: 'BLUE TEAM • LEFT SIDE',
        ring: 'tw-ring-blue-200',
        activeBtn: 'tw-border-blue-600 tw-bg-blue-50',
      }
    : {
        border: 'tw-border-red-300',
        headerBg: 'tw-bg-red-600',
        badge: 'RED TEAM • RIGHT SIDE',
        ring: 'tw-ring-red-200',
        activeBtn: 'tw-border-red-600 tw-bg-red-50',
      };

  const inputId = `player-${playerNumber}-name`;

  return (
    <div className={`tw-rounded-3xl tw-bg-white tw-border-2 ${theme.border} tw-shadow-game tw-overflow-hidden tw-h-full`}>
      <div className={`${theme.headerBg} tw-text-white tw-px-5 tw-py-3.5 tw-flex tw-items-center tw-justify-between`}>
        <div>
          <span className="tw-text-xs tw-font-extrabold tw-tracking-wider tw-opacity-90 tw-block">
            {theme.badge}
          </span>
          <h2 className="kt-display tw-text-2xl tw-font-bold tw-mb-0">
            Player {playerNumber}
          </h2>
        </div>
        <AvatarBadge avatar={avatar} team={team} size={52} />
      </div>

      <div className="tw-p-5">
        <div className="mb-4">
          <label htmlFor={inputId} className="form-label tw-font-extrabold tw-text-slate-800">
            Player {playerNumber} Name
          </label>
          <input
            id={inputId}
            type="text"
            maxLength={24}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={`Enter Player ${playerNumber} name...`}
            className={`form-control form-control-lg tw-rounded-xl tw-font-bold ${
              error ? 'is-invalid' : ''
            }`}
            aria-describedby={error ? `${inputId}-error` : undefined}
          />
          {error ? (
            <div id={`${inputId}-error`} className="invalid-feedback tw-font-bold tw-block">
              {error}
            </div>
          ) : (
            <div className="form-text tw-font-semibold tw-text-slate-500">
              1–24 characters • No account needed
            </div>
          )}
        </div>

        <div>
          <span className="form-label tw-font-extrabold tw-text-slate-800 tw-block tw-mb-2">
            Choose Team Captain Avatar
          </span>
          <div className="tw-grid tw-grid-cols-2 sm:tw-grid-cols-4 tw-gap-2">
            {AVATAR_OPTIONS.map((opt) => {
              const selected = avatar === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onAvatarChange(opt.id)}
                  aria-pressed={selected}
                  className={`kt-touch-btn tw-p-2.5 tw-rounded-2xl tw-border-2 tw-flex tw-flex-col tw-items-center tw-gap-1 ${
                    selected
                      ? `${theme.activeBtn} tw-ring-2 ${theme.ring}`
                      : 'tw-border-slate-200 tw-bg-white hover:tw-bg-slate-50'
                  }`}
                >
                  <AvatarBadge avatar={opt.id} team={team} size={42} />
                  <span className="tw-text-xs tw-font-extrabold tw-text-slate-800">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
