import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Volume2, VolumeX, Trophy, Play } from 'lucide-react';
import { toggleMute } from '../store/preferencesSlice';

export function Navbar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isMuted = useSelector((state) => state.preferences.isMuted);

  return (
    <header className="tw-sticky tw-top-0 tw-z-40 tw-bg-white/95 tw-backdrop-blur tw-border-b tw-border-slate-200 tw-shadow-sm">
      <div className="container-lg tw-py-2.5 tw-flex tw-items-center tw-justify-between tw-gap-3">
        <Link
          to="/"
          className="tw-flex tw-items-center tw-gap-2.5 tw-no-underline tw-text-slate-900"
        >
          <span className="tw-inline-flex tw-items-center tw-justify-center tw-w-10 tw-h-10 tw-rounded-xl tw-bg-gradient-to-br tw-from-blue-600 tw-via-indigo-600 tw-to-red-600 tw-text-white tw-shadow-sm">
            <Trophy size={20} strokeWidth={2.4} />
          </span>
          <div>
            <span className="kt-display tw-font-bold tw-text-xl tw-tracking-tight tw-block tw-leading-none">
              Knowledge <span className="tw-text-blue-600">Tug</span>
            </span>
            <span className="tw-text-[11px] tw-font-semibold tw-text-slate-500 tw-uppercase tw-tracking-wider">
              2-Player Arena
            </span>
          </div>
        </Link>

        <nav className="tw-flex tw-items-center tw-gap-2 sm:tw-gap-4" aria-label="Main navigation">
          {location.pathname === '/' && (
            <>
              <a
                href="#difficulty-section"
                className="d-none d-md-inline-block tw-text-sm tw-font-bold tw-text-slate-600 hover:tw-text-blue-600 tw-no-underline"
              >
                Modes
              </a>
              <a
                href="#how-to-play"
                className="d-none d-md-inline-block tw-text-sm tw-font-bold tw-text-slate-600 hover:tw-text-blue-600 tw-no-underline"
              >
                How to Play
              </a>
              <a
                href="#subjects-section"
                className="d-none d-md-inline-block tw-text-sm tw-font-bold tw-text-slate-600 hover:tw-text-blue-600 tw-no-underline"
              >
                Subjects
              </a>
            </>
          )}

          <button
            type="button"
            onClick={() => dispatch(toggleMute())}
            className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-1.5 tw-px-3 tw-py-2 tw-rounded-xl tw-border tw-border-slate-200 tw-bg-slate-50 hover:tw-bg-slate-100 tw-text-slate-700 tw-text-sm tw-font-bold"
            aria-label={isMuted ? 'Unmute game sounds' : 'Mute game sounds'}
            title={isMuted ? 'Sound Off' : 'Sound On'}
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} className="tw-text-blue-600" />}
            <span className="d-none d-sm-inline">{isMuted ? 'Muted' : 'Sound'}</span>
          </button>

          {location.pathname !== '/setup' && (
            <Link
              to="/setup"
              className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-1.5 tw-px-3.5 tw-py-2 tw-rounded-xl tw-bg-blue-600 hover:tw-bg-blue-700 tw-text-white tw-font-bold tw-text-sm tw-no-underline tw-shadow-tactileBlue"
            >
              <Play size={16} fill="currentColor" />
              <span>Play Now</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
