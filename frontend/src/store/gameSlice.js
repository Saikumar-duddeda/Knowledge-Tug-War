import { createSlice } from '@reduxjs/toolkit';

export const DEFAULT_WIN_THRESHOLD = 5;
export const DEFAULT_QUESTION_DURATION_SEC = 20;

export function createInitialGameState() {
  return {
    matchId: null,
    gameStatus: 'idle', // 'idle' | 'loading' | 'countdown' | 'playing' | 'paused' | 'completed' | 'error'
    countdownValue: 3,
    selectedDifficulty: 'easy',
    winThreshold: DEFAULT_WIN_THRESHOLD,
    questionDurationSec: DEFAULT_QUESTION_DURATION_SEC,
    error: null,

    player1: {
      name: '',
      avatar: 'astro',
      team: 'blue',
    },
    player2: {
      name: '',
      avatar: 'dino',
      team: 'red',
    },

    questionSequence: [],
    usedQuestionIds: [],
    reserveExhausted: false,

    player1QuestionIndex: 0,
    player2QuestionIndex: 0,
    player1Status: 'answering', // 'answering' | 'feedback' | 'locked'
    player2Status: 'answering',
    player1TimerRemaining: DEFAULT_QUESTION_DURATION_SEC,
    player2TimerRemaining: DEFAULT_QUESTION_DURATION_SEC,
    player1Feedback: null,
    player2Feedback: null,
    player1Answers: [],
    player2Answers: [],

    player1CorrectCount: 0,
    player2CorrectCount: 0,
    player1PullCount: 0,
    player2PullCount: 0,
    ropePosition: 0,

    isPaused: false,
    winner: null, // null | 'player1' | 'player2' | 'draw'
    winReason: null, // null | 'boundary_crossed' | 'questions_exhausted'
    matchStartTime: null,
    matchEndTime: null,
  };
}

const gameSlice = createSlice({
  name: 'game',
  initialState: createInitialGameState(),
  reducers: {
    setSelectedDifficulty(state, action) {
      state.selectedDifficulty = action.payload;
    },
    setPlayerProfiles(state, action) {
      const { player1, player2 } = action.payload;
      if (player1) {
        state.player1 = { ...state.player1, ...player1, team: 'blue' };
      }
      if (player2) {
        state.player2 = { ...state.player2, ...player2, team: 'red' };
      }
    },
    setMatchLoading(state) {
      state.gameStatus = 'loading';
      state.isPaused = false;
      state.error = null;
    },
    setMatchError(state, action) {
      state.gameStatus = 'error';
      state.isPaused = false;
      state.error = action.payload || 'Unable to start match';
    },
    initializeMatch(state, action) {
      const {
        matchId,
        difficulty,
        player1,
        player2,
        questions,
        reserveExhausted = false,
        winThreshold = DEFAULT_WIN_THRESHOLD,
        questionDurationSec = DEFAULT_QUESTION_DURATION_SEC,
      } = action.payload;

      state.matchId = matchId;
      state.selectedDifficulty = difficulty;
      state.winThreshold = winThreshold;
      state.questionDurationSec = questionDurationSec;
      state.error = null;

      state.player1 = { ...player1, team: 'blue' };
      state.player2 = { ...player2, team: 'red' };

      state.questionSequence = questions;
      state.usedQuestionIds = questions.map((q) => q.questionId);
      state.reserveExhausted = reserveExhausted;

      state.player1QuestionIndex = 0;
      state.player2QuestionIndex = 0;
      state.player1Status = 'answering';
      state.player2Status = 'answering';
      state.player1TimerRemaining = questionDurationSec;
      state.player2TimerRemaining = questionDurationSec;
      state.player1Feedback = null;
      state.player2Feedback = null;
      state.player1Answers = [];
      state.player2Answers = [];

      state.player1CorrectCount = 0;
      state.player2CorrectCount = 0;
      state.player1PullCount = 0;
      state.player2PullCount = 0;
      state.ropePosition = 0;

      state.isPaused = false;
      state.winner = null;
      state.winReason = null;
      state.matchStartTime = null;
      state.matchEndTime = null;
      state.countdownValue = 3;
      state.gameStatus = 'countdown';
    },
    setCountdownValue(state, action) {
      state.countdownValue = action.payload;
    },
    beginPlaying(state, action) {
      state.gameStatus = 'playing';
      state.isPaused = false;
      state.matchStartTime = action.payload || Date.now();
    },
    setPlayerTimerRemaining(state, action) {
      const { playerKey, remaining } = action.payload;
      if (playerKey === 'player1') {
        state.player1TimerRemaining = remaining;
      } else if (playerKey === 'player2') {
        state.player2TimerRemaining = remaining;
      }
    },
    applyPlayerOutcome(state, action) {
      const {
        playerKey,
        answerRecord,
        feedback,
        isCorrect,
        newRopePosition,
        winner,
        winReason,
        completedAt,
      } = action.payload;

      if (playerKey === 'player1') {
        state.player1Status = 'feedback';
        state.player1Feedback = feedback;
        state.player1Answers.push(answerRecord);
        if (isCorrect) {
          state.player1CorrectCount += 1;
          state.player1PullCount += 1;
        }
      } else if (playerKey === 'player2') {
        state.player2Status = 'feedback';
        state.player2Feedback = feedback;
        state.player2Answers.push(answerRecord);
        if (isCorrect) {
          state.player2CorrectCount += 1;
          state.player2PullCount += 1;
        }
      }

      state.ropePosition = newRopePosition;

      if (winner) {
        state.winner = winner;
        state.winReason = winReason || 'boundary_crossed';
        state.gameStatus = 'completed';
        state.isPaused = false;
        state.player1Status = 'locked';
        state.player2Status = 'locked';
        state.matchEndTime = completedAt || Date.now();
      }
    },
    advancePlayerQuestion(state, action) {
      const { playerKey, nextIndex } = action.payload;
      if (state.gameStatus !== 'playing') return;

      if (playerKey === 'player1') {
        state.player1QuestionIndex = nextIndex;
        state.player1Status = 'answering';
        state.player1Feedback = null;
        state.player1TimerRemaining = state.questionDurationSec;
      } else if (playerKey === 'player2') {
        state.player2QuestionIndex = nextIndex;
        state.player2Status = 'answering';
        state.player2Feedback = null;
        state.player2TimerRemaining = state.questionDurationSec;
      }
    },
    appendMatchQuestions(state, action) {
      const { questions, reserveExhausted } = action.payload;
      const existingIds = new Set(state.usedQuestionIds);
      const uniqueNew = questions.filter((q) => !existingIds.has(q.questionId));
      if (uniqueNew.length > 0) {
        state.questionSequence.push(...uniqueNew);
        state.usedQuestionIds.push(...uniqueNew.map((q) => q.questionId));
      }
      if (typeof reserveExhausted === 'boolean') {
        state.reserveExhausted = reserveExhausted;
      }
    },
    completeMatchFromExhaustion(state, action) {
      const { winner, winReason, completedAt } = action.payload;
      state.winner = winner;
      state.winReason = winReason || 'questions_exhausted';
      state.gameStatus = 'completed';
      state.isPaused = false;
      state.player1Status = 'locked';
      state.player2Status = 'locked';
      state.matchEndTime = completedAt || Date.now();
    },
    pauseMatch(state) {
      if (state.gameStatus === 'playing') {
        state.isPaused = true;
        state.gameStatus = 'paused';
      }
    },
    resumeMatch(state) {
      if (state.gameStatus === 'paused') {
        state.isPaused = false;
        state.gameStatus = 'playing';
      }
    },
    resetGameToIdle(state) {
      const fresh = createInitialGameState();
      fresh.selectedDifficulty = state.selectedDifficulty;
      fresh.player1 = state.player1;
      fresh.player2 = state.player2;
      return fresh;
    },
  },
});

export const {
  setSelectedDifficulty,
  setPlayerProfiles,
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
} = gameSlice.actions;

export default gameSlice.reducer;
