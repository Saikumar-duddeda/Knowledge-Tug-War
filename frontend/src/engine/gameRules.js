/**
 * Pure deterministic game rules for Knowledge Tug.
 * Contains zero timers, DOM references, or Phaser dependencies so every rule is 100% unit-testable.
 */

export function clampRopePosition(position, winThreshold) {
  return Math.max(-winThreshold, Math.min(winThreshold, position));
}

export function calculateNextRopePosition(currentPosition, playerKey, isCorrect, winThreshold) {
  if (!isCorrect) {
    return currentPosition;
  }
  const delta = playerKey === 'player1' ? -1 : 1;
  return clampRopePosition(currentPosition + delta, winThreshold);
}

/**
 * Checks if either team has crossed the opponent's losing boundary.
 * ropePosition <= -winThreshold => Player 1 pulled marker across Player 2's losing boundary => Player 1 wins.
 * ropePosition >= +winThreshold => Player 2 pulled marker across Player 1's losing boundary => Player 2 wins.
 */
export function evaluateBoundaryWinner(ropePosition, winThreshold) {
  if (ropePosition <= -winThreshold) {
    return 'player1';
  }
  if (ropePosition >= winThreshold) {
    return 'player2';
  }
  return null;
}

export function resolveExhaustionWinner(ropePosition) {
  if (ropePosition < 0) return 'player1';
  if (ropePosition > 0) return 'player2';
  return 'draw';
}

export function canPlayerAcceptAnswer(gameState, playerKey) {
  if (!gameState || gameState.gameStatus !== 'playing' || gameState.isPaused) {
    return false;
  }
  const status = playerKey === 'player1' ? gameState.player1Status : gameState.player2Status;
  const remaining =
    playerKey === 'player1' ? gameState.player1TimerRemaining : gameState.player2TimerRemaining;
  const idx =
    playerKey === 'player1' ? gameState.player1QuestionIndex : gameState.player2QuestionIndex;

  if (status !== 'answering') return false;
  if (remaining <= 0) return false;
  if (!gameState.questionSequence[idx]) return false;

  return true;
}

export function evaluateSubmission(gameState, playerKey, selectedOption, { isTimeout = false } = {}) {
  const idx =
    playerKey === 'player1' ? gameState.player1QuestionIndex : gameState.player2QuestionIndex;
  const question = gameState.questionSequence[idx];
  const remaining =
    playerKey === 'player1' ? gameState.player1TimerRemaining : gameState.player2TimerRemaining;

  if (!question) {
    return null;
  }

  const isCorrect = !isTimeout && selectedOption === question.correctAnswer;
  const newRopePosition = calculateNextRopePosition(
    gameState.ropePosition,
    playerKey,
    isCorrect,
    gameState.winThreshold
  );
  const winner = evaluateBoundaryWinner(newRopePosition, gameState.winThreshold);
  const timeSpentSec = Math.max(0, gameState.questionDurationSec - remaining);

  const feedbackStatus = isTimeout ? 'timeout' : isCorrect ? 'correct' : 'incorrect';

  return {
    isCorrect,
    newRopePosition,
    winner,
    winReason: winner ? 'boundary_crossed' : null,
    answerRecord: {
      questionId: question.questionId,
      subject: question.subject,
      selectedOption: isTimeout ? null : selectedOption,
      correctAnswer: question.correctAnswer,
      isCorrect,
      isTimeout,
      timeSpentSec,
    },
    feedback: {
      status: feedbackStatus,
      selectedOption: isTimeout ? null : selectedOption,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
    },
  };
}
