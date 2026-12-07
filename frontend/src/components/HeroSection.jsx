import React from 'react';
import { Sparkles, PlayCircle, Users, Zap } from 'lucide-react';

export function HeroSection({ onStartPlaying }) {
  return (
    <section className="tw-relative tw-overflow-hidden tw-bg-gradient-to-br tw-from-blue-50 tw-via-white tw-to-red-50 tw-border-b tw-border-slate-200">
      <div className="container-lg py-5">
        <div className="row align-items-center g-4">
          <div className="col-lg-6">
            <div className="tw-inline-flex tw-items-center tw-gap-2 tw-px-3.5 tw-py-1.5 tw-rounded-full tw-bg-amber-100 tw-text-amber-800 tw-font-bold tw-text-xs sm:tw-text-sm tw-mb-4 tw-border tw-border-amber-200">
              <Sparkles size={16} />
              <span>Same-Screen 2-Player Educational Arena • No Login Required</span>
            </div>

            <h1 className="kt-display tw-text-4xl sm:tw-text-5xl tw-font-bold tw-text-slate-900 tw-leading-tight tw-mb-4">
              Learn Through Play.{' '}
              <span className="tw-bg-gradient-to-r tw-from-blue-600 tw-to-red-600 tw-bg-clip-text tw-text-transparent">
                Compete Through Knowledge.
              </span>
            </h1>

            <p className="tw-text-lg tw-text-slate-600 tw-font-semibold tw-mb-6 tw-max-w-xl">
              Challenge your friends, answer exciting questions and pull your way to victory!
            </p>

            <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-3 tw-mb-6">
              <button
                type="button"
                onClick={onStartPlaying}
                className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-2.5 tw-px-7 tw-py-3.5 tw-rounded-2xl tw-bg-amber-500 hover:tw-bg-amber-400 tw-text-slate-950 tw-font-extrabold tw-text-lg tw-border-0 tw-shadow-tactileGold"
              >
                <PlayCircle size={22} />
                <span>START PLAYING</span>
              </button>

              <a
                href="#how-to-play"
                className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-2 tw-px-5 tw-py-3.5 tw-rounded-2xl tw-bg-white hover:tw-bg-slate-50 tw-text-slate-800 tw-font-bold tw-text-base tw-border tw-border-slate-300 tw-no-underline"
              >
                See How It Works
              </a>
            </div>

            <div className="tw-flex tw-flex-wrap tw-gap-4 tw-text-sm tw-font-bold tw-text-slate-600">
              <span className="tw-inline-flex tw-items-center tw-gap-1.5">
                <Users size={16} className="tw-text-blue-600" />
                2 Players, 1 Device
              </span>
              <span className="tw-inline-flex tw-items-center tw-gap-1.5">
                <Zap size={16} className="tw-text-amber-500" />
                Independent Fast-Paced Turns
              </span>
              <span className="tw-inline-flex tw-items-center tw-gap-1.5">
                <Sparkles size={16} className="tw-text-red-600" />
                450+ Curated Questions
              </span>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="tw-relative tw-rounded-3xl tw-bg-white tw-p-4 sm:tw-p-5 tw-shadow-game tw-border tw-border-slate-200">
              <svg
                viewBox="0 0 600 320"
                className="tw-w-full tw-h-auto tw-rounded-2xl"
                role="img"
                aria-label="Illustration of Blue Team and Red Team competing in a Knowledge Tug match"
              >
                <defs>
                  <linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#BAE6FD" />
                    <stop offset="100%" stopColor="#EFF6FF" />
                  </linearGradient>
                  <linearGradient id="heroTurf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>

                <rect width="600" height="225" fill="url(#heroSky)" />
                <circle cx="515" cy="56" r="28" fill="#FDE047" />
                <ellipse cx="120" cy="58" rx="45" ry="18" fill="#FFFFFF" opacity="0.9" />
                <ellipse cx="350" cy="44" rx="52" ry="20" fill="#FFFFFF" opacity="0.85" />

                <rect y="220" width="600" height="100" fill="url(#heroTurf)" />
                <line x1="300" y1="220" x2="300" y2="320" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="8 6" />
                <line x1="95" y1="220" x2="95" y2="320" stroke="#DC2626" strokeWidth="4" opacity="0.7" />
                <line x1="505" y1="220" x2="505" y2="320" stroke="#2563EB" strokeWidth="4" opacity="0.7" />

                {/* Shared Rope */}
                <line x1="120" y1="215" x2="480" y2="215" stroke="#B45309" strokeWidth="10" strokeLinecap="round" />
                <line x1="120" y1="215" x2="480" y2="215" stroke="#F59E0B" strokeWidth="4" strokeDasharray="10 10" strokeLinecap="round" />

                {/* Center Flag Marker */}
                <g className="kt-float-slow">
                  <line x1="300" y1="215" x2="300" y2="168" stroke="#1E293B" strokeWidth="4" />
                  <polygon points="300,168 334,180 300,192" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
                </g>

                {/* Blue Team Characters */}
                <g transform="translate(120,152)">
                  <ellipse cx="20" cy="88" rx="22" ry="7" fill="#064E3B" opacity="0.3" />
                  <rect x="6" y="34" width="28" height="40" rx="10" fill="#2563EB" />
                  <circle cx="20" cy="20" r="16" fill="#FDE68A" stroke="#1D4ED8" strokeWidth="3" />
                  <circle cx="25" cy="18" r="2.5" fill="#0F172A" />
                  <rect x="6" y="6" width="28" height="8" rx="4" fill="#1D4ED8" />
                </g>
                <g transform="translate(182,158)">
                  <ellipse cx="20" cy="82" rx="22" ry="7" fill="#064E3B" opacity="0.3" />
                  <rect x="6" y="30" width="28" height="38" rx="10" fill="#3B82F6" />
                  <circle cx="20" cy="18" r="15" fill="#FDBA74" stroke="#1D4ED8" strokeWidth="3" />
                  <circle cx="25" cy="16" r="2.5" fill="#0F172A" />
                </g>

                {/* Red Team Characters */}
                <g transform="translate(380,158)">
                  <ellipse cx="20" cy="82" rx="22" ry="7" fill="#064E3B" opacity="0.3" />
                  <rect x="6" y="30" width="28" height="38" rx="10" fill="#EF4444" />
                  <circle cx="20" cy="18" r="15" fill="#FDE68A" stroke="#B91C1C" strokeWidth="3" />
                  <circle cx="15" cy="16" r="2.5" fill="#0F172A" />
                </g>
                <g transform="translate(442,152)">
                  <ellipse cx="20" cy="88" rx="22" ry="7" fill="#064E3B" opacity="0.3" />
                  <rect x="6" y="34" width="28" height="40" rx="10" fill="#DC2626" />
                  <circle cx="20" cy="20" r="16" fill="#FDBA74" stroke="#B91C1C" strokeWidth="3" />
                  <circle cx="15" cy="18" r="2.5" fill="#0F172A" />
                  <rect x="6" y="6" width="28" height="8" rx="4" fill="#B91C1C" />
                </g>

                {/* Badges */}
                <rect x="20" y="16" width="128" height="32" rx="12" fill="#2563EB" />
                <text x="84" y="37" textAnchor="middle" fill="#FFFFFF" fontWeight="bold" fontSize="14">
                  BLUE TEAM
                </text>
                <rect x="452" y="16" width="128" height="32" rx="12" fill="#DC2626" />
                <text x="516" y="37" textAnchor="middle" fill="#FFFFFF" fontWeight="bold" fontSize="14">
                  RED TEAM
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
