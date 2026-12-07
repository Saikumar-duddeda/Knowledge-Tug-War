import React from 'react';
import { useSelector } from 'react-redux';
import { AvatarBadge } from '../utils/avatars';
import { PlayerTimer } from './PlayerTimer';
import { QuestionCard } from './QuestionCard';
import { AnswerFeedback } from './AnswerFeedback';
import { gameEngine } from '../engine/engineInstance';

export function PlayerPanel({ playerKey }) {
  const isP1 = playerKey === 'player1';
  const team = isP1 ? 'blue' : 'red';

  const player = useSelector((state) => (isP1 ? state.game.player1 : state.game.player2));
  const questionIndex = useSelector((state) =>
    isP1 ? state.game.player1QuestionIndex : state.game.player2QuestionIndex
  );
  const status = useSelector((state) =>
    isP1 ? state.game.player1Status : state.game.player2Status
  );
  const timerRemaining = useSelector((state) =>
    isP1 ? state.game.player1TimerRemaining : state.game.player2TimerRemaining
  );
  const feedback = useSelector((state) =>
    isP1 ? state.game.player1Feedback : state.game.player2Feedback
  );
  const correctCount = useSelector((state) =>
    isP1 ? state.game.player1CorrectCount : state.game.player2CorrectCount
  );
  const pullCount = useSelector((state) =>
    isP1 ? state.game.player1PullCount : state.game.player2PullCount
  );
  const questionDurationSec = useSelector((state) => state.game.questionDurationSec);
  const gameStatus = useSelector((state) => state.game.gameStatus);
  const isPaused = useSelector((state) => state.game.isPaused);
  const currentQuestion = useSelector((state) => state.game.questionSequence[questionIndex]);

  const isDisabled = gameStatus !== 'playing' || isPaused || status !== 'answering';

  const headerClasses = isP1
    ? 'tw-bg-gradient-to-r tw-from-blue-600 tw-to-blue-700'
    : 'tw-bg-gradient-to-r tw-from-red-600 tw-to-red-700';

  const cardBorder = isP1 ? 'tw-border-blue-300' : 'tw-border-red-300';

  return (
    <section
      className={`tw-flex tw-flex-col tw-h-full tw-min-h-0 tw-rounded-2xl tw-bg-white tw-border-2 ${cardBorder} tw-shadow-md tw-overflow-hidden`}
      aria-label={`${player.name || `Player ${isP1 ? 1 : 2}`} question panel`}
    >
      {/* Compact Player Header */}
      <div className={`kt-player-header ${headerClasses} tw-text-white tw-px-3 tw-py-2 tw-flex tw-items-center tw-justify-between tw-gap-2 tw-shrink-0`}>
        <div className="tw-flex tw-items-center tw-gap-2 tw-min-w-0">
          <AvatarBadge avatar={player.avatar} team={team} size={36} className="tw-shrink-0" />
          <div className="tw-min-w-0">
            <div className="tw-text-[10px] tw-font-extrabold tw-uppercase tw-tracking-wider tw-opacity-85 kt-compact-hide">
              {isP1 ? 'Blue Team' : 'Red Team'}
            </div>
            <div className="kt-display tw-font-bold tw-text-sm sm:tw-text-base tw-truncate">
              {player.name || `Player ${isP1 ? 1 : 2}`}
            </div>
          </div>
        </div>

        <div className="tw-flex tw-items-center tw-gap-1.5 tw-shrink-0">
          <span
            className="tw-px-2 py-0.5 tw-rounded-lg tw-bg-white/20 tw-text-xs tw-font-extrabold"
            title="Correct answers"
          >
            ✓ {correctCount}
          </span>
          <span
            className="tw-px-2 py-0.5 tw-rounded-lg tw-bg-amber-400 tw-text-slate-950 tw-text-xs tw-font-extrabold"
            title="Pulling steps earned"
          >
            Pulls: {pullCount}
          </span>
        </div>
      </div>

      {/* Timer + Question Body */}
      <div className="kt-panel-scroll kt-panel-body tw-flex-1 tw-p-2.5 sm:tw-p-3.5 tw-flex tw-flex-col tw-justify-between">
        <div>
          <div className="kt-timer-wrap tw-mb-2.5">
            <PlayerTimer remaining={timerRemaining} total={questionDurationSec} team={team} />
          </div>

          <QuestionCard
            question={currentQuestion}
            questionNumber={questionIndex + 1}
            team={team}
            playerName={player.name || `Player ${isP1 ? 1 : 2}`}
            disabled={isDisabled}
            feedback={feedback}
            onSelectOption={(option) => gameEngine.submitAnswer(playerKey, option)}
          />
        </div>

        <AnswerFeedback feedback={feedback} />
      </div>
    </section>
  );
}
