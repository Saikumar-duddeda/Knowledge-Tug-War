import React from 'react';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export function AnswerFeedback({ feedback }) {
  if (!feedback) return null;

  const isCorrect = feedback.status === 'correct';
  const isTimeout = feedback.status === 'timeout';

  const containerClass = isCorrect
    ? 'tw-bg-emerald-50 tw-border-emerald-300 tw-text-emerald-950'
    : 'tw-bg-rose-50 tw-border-rose-300 tw-text-rose-950';

  return (
    <div
      className={`kt-answer-feedback tw-rounded-xl tw-border-2 tw-p-2.5 sm:tw-p-3 tw-mt-2 ${containerClass}`}
      role="status"
      aria-live="polite"
    >
      <div className="tw-flex tw-items-center tw-gap-2 tw-font-extrabold tw-text-sm">
        {isCorrect ? (
          <>
            <CheckCircle2 size={18} className="tw-text-emerald-600 tw-shrink-0" />
            <span>Correct! +1 Rope Pull!</span>
          </>
        ) : isTimeout ? (
          <>
            <Clock size={18} className="tw-text-rose-600 tw-shrink-0" />
            <span>Time&apos;s Up! Answer: {feedback.correctAnswer}</span>
          </>
        ) : (
          <>
            <XCircle size={18} className="tw-text-rose-600 tw-shrink-0" />
            <span>Incorrect! Answer: {feedback.correctAnswer}</span>
          </>
        )}
      </div>

      {feedback.explanation && (
        <p className="tw-text-xs tw-font-semibold tw-mt-1 tw-mb-0 tw-opacity-90 tw-leading-snug">
          {feedback.explanation}
        </p>
      )}
    </div>
  );
}
