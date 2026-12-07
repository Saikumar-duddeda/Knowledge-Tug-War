import {
  setMatchLoading,
  setMatchError,
  initializeMatch,
  setCountdownValue,
  beginPlaying,
  setPlayerTimerRemaining,
  applyPlayerOutcome,
  advancePlayerQuestion,
  appendMatchQuestions,
  completeMatchFromExhaustion,
  pauseMatch,
  resumeMatch,
  resetGameToIdle,
  DEFAULT_WIN_THRESHOLD,
  DEFAULT_QUESTION_DURATION_SEC,
} from '../store/gameSlice';
import { addLocalMatchHistory } from '../store/preferencesSlice';
import {
  createMatchApi,
  replenishMatchApi,
  completeMatchApi,
} from '../api/client';
import {
  canPlayerAcceptAnswer,
  evaluateSubmission,
  resolveExhaustionWinner,
} from './gameRules';
import { soundEffects } from './soundEffects';

const CORRECT_FEEDBACK_DELAY_MS = 1000;
const INCORRECT_FEEDBACK_DELAY_MS = 1700;

/**
 * Authoritative GameEngine coordinator bound to the Redux store.
 * Keeps all timers outside Redux state while keeping Redux as the single source of truth.
 */
export class GameEngine {
  constructor(reduxStore, options = {}) {
    this.store = reduxStore;
    this.api = {
      createMatch: options.createMatchApi || createMatchApi,
      replenishMatch: options.replenishMatchApi || replenishMatchApi,
      completeMatch: options.completeMatchApi || completeMatchApi,
    };
    this.delays = {
      countdownStepMs: options.countdownStepMs ?? 550,
      correctFeedbackMs: options.correctFeedbackMs ?? CORRECT_FEEDBACK_DELAY_MS,
      incorrectFeedbackMs: options.incorrectFeedbackMs ?? INCORRECT_FEEDBACK_DELAY_MS,
    };

    this.countdownTimeoutId = null;
    this.playerTimers = {
      player1: null,
      player2: null,
    };
    this.feedbackTimers = {
      player1: { timeoutId: null, remainingMs: 0, startedAt: 0, callback: null },
      player2: { timeoutId: null, remainingMs: 0, startedAt: 0, callback: null },
    };
    this.replenishingPromise = null;
    this.completionDispatchedForMatch = null;
  }

  getState() {
    return this.store.getState().game;
  }

  clearAllTimers() {
    if (this.countdownTimeoutId) {
      clearTimeout(this.countdownTimeoutId);
      this.countdownTimeoutId = null;
    }
    for (const key of ['player1', 'player2']) {
      this.stopPlayerTimer(key);
      this.clearFeedbackTimer(key);
    }
  }

  stopPlayerTimer(playerKey) {
    if (this.playerTimers[playerKey]) {
      clearInterval(this.playerTimers[playerKey]);
      this.playerTimers[playerKey] = null;
    }
  }

  clearFeedbackTimer(playerKey) {
    const slot = this.feedbackTimers[playerKey];
    if (slot.timeoutId) {
      clearTimeout(slot.timeoutId);
    }
    slot.timeoutId = null;
    slot.remainingMs = 0;
    slot.startedAt = 0;
    slot.callback = null;
  }

  async startNewMatch({
    player1,
    player2,
    difficulty,
    winThreshold = DEFAULT_WIN_THRESHOLD,
    questionDurationSec = DEFAULT_QUESTION_DURATION_SEC,
    initialBatchSize = 25,
  }) {
    this.clearAllTimers();
    this.completionDispatchedForMatch = null;
    this.store.dispatch(setMatchLoading());

    try {
      const data = await this.api.createMatch({
        player1Name: player1.name,
        player2Name: player2.name,
        player1Avatar: player1.avatar,
        player2Avatar: player2.avatar,
        difficulty,
        initialBatchSize,
      });

      this.store.dispatch(
        initializeMatch({
          matchId: data.match._id,
          difficulty,
          player1,
          player2,
          questions: data.questions,
          reserveExhausted: Boolean(data.reserveExhausted),
          winThreshold,
          questionDurationSec,
        })
      );

      this.runCountdown(3);
      return data;
    } catch (err) {
      this.store.dispatch(setMatchError(err.message || 'Could not initialize match'));
      throw err;
    }
  }

  runCountdown(currentCount) {
    if (this.getState().gameStatus !== 'countdown') return;

    this.store.dispatch(setCountdownValue(currentCount));
    soundEffects.playCountdownTick(currentCount === 0);

    if (currentCount <= 0) {
      this.countdownTimeoutId = setTimeout(() => {
        if (this.getState().gameStatus !== 'countdown') return;
        this.store.dispatch(beginPlaying(Date.now()));
        this.startPlayerTimer('player1');
        this.startPlayerTimer('player2');
      }, Math.min(this.delays.countdownStepMs, 450));
      return;
    }

    this.countdownTimeoutId = setTimeout(() => {
      this.runCountdown(currentCount - 1);
    }, this.delays.countdownStepMs);
  }

  startPlayerTimer(playerKey) {
    this.stopPlayerTimer(playerKey);
    const state = this.getState();
    if (state.gameStatus !== 'playing' || state.isPaused) return;
    const status = playerKey === 'player1' ? state.player1Status : state.player2Status;
    if (status !== 'answering') return;

    this.playerTimers[playerKey] = setInterval(() => {
      const latest = this.getState();
      if (latest.gameStatus !== 'playing' || latest.isPaused) return;

      const playerStatus = playerKey === 'player1' ? latest.player1Status : latest.player2Status;
      if (playerStatus !== 'answering') {
        this.stopPlayerTimer(playerKey);
        return;
      }

      const currentRemaining =
        playerKey === 'player1' ? latest.player1TimerRemaining : latest.player2TimerRemaining;
      const nextRemaining = Math.max(0, currentRemaining - 1);

      this.store.dispatch(setPlayerTimerRemaining({ playerKey, remaining: nextRemaining }));

      if (nextRemaining <= 0) {
        this.stopPlayerTimer(playerKey);
        this.handleTimeout(playerKey);
      }
    }, 1000);
  }

  submitAnswer(playerKey, selectedOption) {
    const state = this.getState();
    if (!canPlayerAcceptAnswer(state, playerKey)) {
      return false;
    }

    this.stopPlayerTimer(playerKey);
    const outcome = evaluateSubmission(state, playerKey, selectedOption, { isTimeout: false });
    if (!outcome) return false;

    if (outcome.isCorrect) {
      soundEffects.playCorrectPull();
    } else {
      soundEffects.playIncorrect();
    }

    this.processOutcome(playerKey, outcome, outcome.isCorrect ? this.delays.correctFeedbackMs : this.delays.incorrectFeedbackMs);
    return true;
  }

  handleTimeout(playerKey) {
    const state = this.getState();
    if (state.gameStatus !== 'playing' || state.isPaused) return;
    const status = playerKey === 'player1' ? state.player1Status : state.player2Status;
    if (status !== 'answering') return;

    soundEffects.playTimeout();
    const outcome = evaluateSubmission(state, playerKey, null, { isTimeout: true });
    if (!outcome) return;

    this.processOutcome(playerKey, outcome, this.delays.incorrectFeedbackMs);
  }

  processOutcome(playerKey, outcome, feedbackDurationMs) {
    const completedAt = outcome.winner ? Date.now() : null;

    this.store.dispatch(
      applyPlayerOutcome({
        playerKey,
        answerRecord: outcome.answerRecord,
        feedback: outcome.feedback,
        isCorrect: outcome.isCorrect,
        newRopePosition: outcome.newRopePosition,
        winner: outcome.winner,
        winReason: outcome.winReason,
        completedAt,
      })
    );

    if (outcome.winner) {
      this.onMatchCompleted();
      return;
    }

    // Schedule independent advancement ONLY for the answering player
    this.scheduleFeedbackAdvance(playerKey, feedbackDurationMs);
  }

  scheduleFeedbackAdvance(playerKey, durationMs) {
    this.clearFeedbackTimer(playerKey);
    const slot = this.feedbackTimers[playerKey];
    slot.remainingMs = durationMs;
    slot.startedAt = Date.now();
    slot.callback = () => {
      this.advanceSinglePlayer(playerKey);
    };
    slot.timeoutId = setTimeout(() => {
      slot.timeoutId = null;
      slot.remainingMs = 0;
      const cb = slot.callback;
      slot.callback = null;
      if (cb) cb();
    }, durationMs);
  }

  async advanceSinglePlayer(playerKey) {
    const state = this.getState();
    if (state.gameStatus !== 'playing' || state.isPaused) return;

    const currentIndex =
      playerKey === 'player1' ? state.player1QuestionIndex : state.player2QuestionIndex;
    const nextIndex = currentIndex + 1;

    // Prefetch reserve questions if approaching end of current pool
    if (
      nextIndex >= state.questionSequence.length - 5 &&
      !state.reserveExhausted &&
      state.matchId
    ) {
      this.replenishReserve();
    }

    if (nextIndex >= state.questionSequence.length) {
      if (!state.reserveExhausted && state.matchId) {
        await this.replenishReserve();
      }
      const updated = this.getState();
      if (updated.gameStatus !== 'playing') return;

      if (nextIndex >= updated.questionSequence.length) {
        const winner = resolveExhaustionWinner(updated.ropePosition);
        this.store.dispatch(
          completeMatchFromExhaustion({
            winner,
            winReason: 'questions_exhausted',
            completedAt: Date.now(),
          })
        );
        this.onMatchCompleted();
        return;
      }
    }

    this.store.dispatch(advancePlayerQuestion({ playerKey, nextIndex }));
    this.startPlayerTimer(playerKey);
  }

  async replenishReserve() {
    if (this.replenishingPromise) {
      return this.replenishingPromise;
    }
    const state = this.getState();
    if (!state.matchId || state.reserveExhausted) return null;

    this.replenishingPromise = this.api
      .replenishMatch(state.matchId, {
        excludeIds: state.usedQuestionIds,
        batchSize: 30,
      })
      .then((res) => {
        this.store.dispatch(
          appendMatchQuestions({
            questions: res.questions || [],
            reserveExhausted: Boolean(res.reserveExhausted),
          })
        );
        return res;
      })
      .catch(() => {
        // Keep current match running safely even if reserve call fails transiently
        return null;
      })
      .finally(() => {
        this.replenishingPromise = null;
      });

    return this.replenishingPromise;
  }

  pauseGame() {
    const state = this.getState();
    if (state.gameStatus !== 'playing') return;

    this.store.dispatch(pauseMatch());
    this.stopPlayerTimer('player1');
    this.stopPlayerTimer('player2');

    // Freeze any pending feedback-advance timers without losing remaining ms
    for (const key of ['player1', 'player2']) {
      const slot = this.feedbackTimers[key];
      if (slot.timeoutId) {
        clearTimeout(slot.timeoutId);
        slot.timeoutId = null;
        const elapsed = Date.now() - slot.startedAt;
        slot.remainingMs = Math.max(50, slot.remainingMs - elapsed);
      }
    }
  }

  resumeGame() {
    const state = this.getState();
    if (state.gameStatus !== 'paused') return;

    this.store.dispatch(resumeMatch());
    const resumed = this.getState();

    for (const key of ['player1', 'player2']) {
      const status = key === 'player1' ? resumed.player1Status : resumed.player2Status;
      const slot = this.feedbackTimers[key];

      if (status === 'answering') {
        this.startPlayerTimer(key);
      } else if (status === 'feedback' && slot.callback && slot.remainingMs > 0) {
        this.scheduleFeedbackAdvance(key, slot.remainingMs);
      }
    }
  }

  async restartMatch() {
    const state = this.getState();
    const config = {
      player1: { ...state.player1 },
      player2: { ...state.player2 },
      difficulty: state.selectedDifficulty,
      winThreshold: state.winThreshold,
      questionDurationSec: state.questionDurationSec,
    };
    return this.startNewMatch(config);
  }

  onMatchCompleted() {
    this.clearAllTimers();
    const state = this.getState();
    if (!state.matchId || this.completionDispatchedForMatch === state.matchId) {
      return;
    }
    this.completionDispatchedForMatch = state.matchId;

    soundEffects.playVictoryFanfare();

    const durationSec =
      state.matchStartTime && state.matchEndTime
        ? Math.max(1, Math.round((state.matchEndTime - state.matchStartTime) / 1000))
        : 0;

    this.store.dispatch(
      addLocalMatchHistory({
        id: state.matchId,
        player1Name: state.player1.name,
        player2Name: state.player2.name,
        difficulty: state.selectedDifficulty,
        player1CorrectCount: state.player1CorrectCount,
        player2CorrectCount: state.player2CorrectCount,
        player1PullCount: state.player1PullCount,
        player2PullCount: state.player2PullCount,
        winner: state.winner,
        winReason: state.winReason,
        finalRopePosition: state.ropePosition,
        durationSec,
        completedAt: new Date().toISOString(),
      })
    );

    this.api
      .completeMatch(state.matchId, {
        player1CorrectCount: state.player1CorrectCount,
        player2CorrectCount: state.player2CorrectCount,
        player1PullCount: state.player1PullCount,
        player2PullCount: state.player2PullCount,
        winner: state.winner,
        winReason: state.winReason || 'boundary_crossed',
        finalRopePosition: state.ropePosition,
      })
      .catch((err) => {
        console.warn('Could not persist match completion to backend:', err.message);
      });
  }

  cleanup() {
    this.clearAllTimers();
  }

  exitToHome() {
    this.clearAllTimers();
    this.store.dispatch(resetGameToIdle());
  }
}
