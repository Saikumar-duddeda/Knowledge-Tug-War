import React from 'react';
import { AnswerOption } from './AnswerOption';

export function QuestionCard({
  question,
  questionNumber,
  team,
  playerName,
  disabled,
  feedback,
  onSelectOption,
}) {
  if (!question) {
    return (
      <div className="tw-p-4 tw-text-center tw-text-slate-500 tw-font-bold">
        Preparing next question...
      </div>
    );
  }

  const tagClass =
    team === 'blue' ? 'tw-bg-blue-50 tw-text-blue-700' : 'tw-bg-red-50 tw-text-red-700';

  return (
    <div>
      <div className="kt-question-meta tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-1.5 tw-mb-2">
        <span className={`tw-px-2.5 tw-py-0.5 tw-rounded-full tw-text-xs tw-font-extrabold ${tagClass}`}>
          Question {questionNumber}
        </span>
        <span className="tw-text-[11px] tw-font-extrabold tw-text-slate-500 tw-truncate">
          {question.subject} • {question.topic}
        </span>
      </div>

      <h3 className="kt-question-text kt-display tw-text-base sm:tw-text-lg tw-font-bold tw-text-slate-900 tw-leading-snug tw-mb-3">
        {question.question}
      </h3>

      <div className="kt-options-list tw-grid tw-grid-cols-1 tw-gap-1.5 sm:tw-gap-2">
        {question.options.map((opt, idx) => (
          <AnswerOption
            key={`${question.questionId}-${idx}`}
            index={idx}
            optionText={opt}
            team={team}
            disabled={disabled}
            feedback={feedback}
            onSelect={onSelectOption}
            playerName={playerName}
          />
        ))}
      </div>
    </div>
  );
}
