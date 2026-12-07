import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export function DifficultyCard({
  level,
  title,
  gradeBadge,
  description,
  subjectsPreview,
  accentClasses,
  icon,
  isSelected,
  onSelect,
}) {
  return (
    <div className="col-md-4">
      <button
        type="button"
        onClick={() => onSelect(level)}
        className={`kt-touch-btn tw-w-full tw-h-full tw-text-left tw-rounded-3xl tw-p-6 tw-border-2 tw-bg-white tw-flex tw-flex-col tw-justify-between tw-transition-all hover:tw--translate-y-1.5 hover:tw-shadow-game ${
          isSelected
            ? `${accentClasses.borderSelected} tw-shadow-game tw-ring-4 ${accentClasses.ring}`
            : 'tw-border-slate-200 tw-shadow-sm'
        }`}
      >
        <div>
          <div className="tw-flex tw-items-center tw-justify-between tw-mb-4">
            <span
              className={`tw-inline-flex tw-items-center tw-justify-center tw-w-14 tw-h-14 tw-rounded-2xl ${accentClasses.iconBg} ${accentClasses.iconText}`}
            >
              {icon}
            </span>
            <span
              className={`tw-px-3 tw-py-1 tw-rounded-full tw-text-xs tw-font-extrabold ${accentClasses.badgeBg} ${accentClasses.badgeText}`}
            >
              {gradeBadge}
            </span>
          </div>

          <div className="tw-flex tw-items-center tw-gap-2 tw-mb-2">
            <h3 className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900 tw-mb-0">
              {title}
            </h3>
            {isSelected && <CheckCircle2 size={20} className={accentClasses.iconText} />}
          </div>

          <p className="tw-text-slate-600 tw-font-semibold tw-text-sm tw-mb-4">
            {description}
          </p>

          <div className="tw-flex tw-flex-wrap tw-gap-1.5 tw-mb-5">
            {subjectsPreview.map((subj) => (
              <span
                key={subj}
                className="tw-px-2.5 tw-py-1 tw-rounded-lg tw-bg-slate-100 tw-text-slate-700 tw-text-xs tw-font-bold"
              >
                {subj}
              </span>
            ))}
          </div>
        </div>

        <div
          className={`tw-w-full tw-py-2.5 tw-px-4 tw-rounded-xl tw-font-extrabold tw-text-sm tw-flex tw-items-center tw-justify-between ${accentClasses.ctaBg} ${accentClasses.ctaText}`}
        >
          <span>Select {title}</span>
          <ArrowRight size={18} />
        </div>
      </button>
    </div>
  );
}
