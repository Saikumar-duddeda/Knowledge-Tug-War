import React from 'react';
import { Check, X } from 'lucide-react';

const LETTERS = ['A', 'B', 'C', 'D'];

export function AnswerOption({
  index,
  optionText,
  team,
  disabled,
  feedback,
  onSelect,
  playerName,
}) {
  const isBlue = team === 'blue';
  const letter = LETTERS[index] || String(index + 1);

  let stateClasses = isBlue
    ? 'tw-bg-white hover:tw-bg-blue-50 tw-border-blue-200 hover:tw-border-blue-500 tw-text-slate-900'
    : 'tw-bg-white hover:tw-bg-red-50 tw-border-red-200 hover:tw-border-red-500 tw-text-slate-900';

  let badgeClasses = isBlue
    ? 'tw-bg-blue-100 tw-text-blue-800'
    : 'tw-bg-red-100 tw-text-red-800';

  let statusIcon = null;

  if (feedback) {
    const isCorrectOption = optionText === feedback.correctAnswer;
    const isSelectedOption = optionText === feedback.selectedOption;

    if (isCorrectOption) {
      stateClasses = 'tw-bg-emerald-50 tw-border-emerald-500 tw-text-emerald-950 tw-ring-2 tw-ring-emerald-200';
      badgeClasses = 'tw-bg-emerald-600 tw-text-white';
      statusIcon = <Check size={18} strokeWidth={3} className="tw-text-emerald-700 tw-shrink-0" />;
    } else if (isSelectedOption && !isCorrectOption) {
      stateClasses = 'tw-bg-rose-50 tw-border-rose-500 tw-text-rose-950 tw-ring-2 tw-ring-rose-200';
      badgeClasses = 'tw-bg-rose-600 tw-text-white';
      statusIcon = <X size={18} strokeWidth={3} className="tw-text-rose-700 tw-shrink-0" />;
    } else {
      stateClasses = 'tw-bg-slate-50 tw-border-slate-200 tw-text-slate-400 tw-opacity-75';
      badgeClasses = 'tw-bg-slate-200 tw-text-slate-500';
    }
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(optionText)}
      aria-label={`${playerName} option ${letter}: ${optionText}`}
      className={`kt-touch-btn kt-option-btn tw-w-full tw-min-h-[48px] tw-px-3 tw-py-2.5 tw-rounded-xl tw-border-2 tw-font-bold tw-text-left tw-text-sm sm:tw-text-base tw-flex tw-items-center tw-justify-between tw-gap-2 disabled:tw-cursor-not-allowed ${stateClasses}`}
    >
      <span className="tw-flex tw-items-center tw-gap-2.5 tw-min-w-0">
        <span
          className={`kt-option-badge tw-w-7 tw-h-7 tw-rounded-lg tw-font-extrabold tw-text-xs tw-flex tw-items-center tw-justify-center tw-shrink-0 ${badgeClasses}`}
        >
          {letter}
        </span>
        <span className="tw-break-words tw-leading-snug">{optionText}</span>
      </span>
      {statusIcon}
    </button>
  );
}
