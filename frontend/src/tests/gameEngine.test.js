import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createAppStore } from '../store/store';
import { GameEngine } from '../engine/GameEngine';

function makeMockQuestions(count = 6) {
  return Array.from({ length: count }, (_, idx) => ({
    questionId: `TEST-${idx + 1}`,
    subject: 'Mathematics',
    topic: 'Arithmetic',
    difficulty: 'easy',
    gradeLevel: 'Class 3',
    question: `What is ${idx + 1} + ${idx + 1}?`,
    options: [String((idx + 1) * 2), '99', '88', '77'],
    correctAnswer: String((idx + 1) * 2),
    explanation: `${idx + 1} + ${idx + 1} = ${(idx + 1) * 2}.`,
  }));
}

describe('Knowledge Tug GameEngine — Independent Progression & Core Rules', () => {
  let store;
  let engine;
  let mockCreate;
  let mockReplenish;
  let mockComplete;

  beforeEach(() => {
    vi.useFakeTimers();
    store = createAppStore();
  });

  afterEach(() => {
    if (engine) engine.cleanup();
    vi.useRealTimers();
  });

  async function initPlayingEngine(questions = makeMockQuestions(6), overrides = {}) {
    mockCreate = vi.fn().mockResolvedValue({
      match: { _id: 'match-123' },
      questions,
      reserveExhausted: overrides.reserveExhausted ?? true,
    });
    mockReplenish = vi.fn().mockResolvedValue({
      questions: overrides.replenishQuestions || [],
      reserveExhausted: true,
    });
    mockComplete = vi.fn().mockResolvedValue({ success: true });

    engine = new GameEngine(store, {
      createMatchApi: mockCreate,
      replenishMatchApi: mockReplenish,
      completeMatchApi: mockComplete,
      countdownStepMs: 100,
      correctFeedbackMs: 500,
      incorrectFeedbackMs: 800,
    });

    await engine.startNewMatch({
      player1: { name: 'Sai', avatar: 'astro' },
      player2: { name: 'Riya', avatar: 'dino' },
      difficulty: 'easy',
      winThreshold: overrides.winThreshold ?? 5,
      questionDurationSec: overrides.questionDurationSec ?? 20,
    });

    // Advance past 3, 2, 1, 0 countdown
    await vi.advanceTimersByTimeAsync(1000);
    expect(store.getState().game.gameStatus).toBe('playing');
  }

  it('enforces independent question progression while sharing the exact same ordered sequence', async () => {
    await initPlayingEngine();

    let g = store.getState().game;
    expect(g.player1QuestionIndex).toBe(0);
    expect(g.player2QuestionIndex).toBe(0);
    expect(g.ropePosition).toBe(0);

    // Event 1: Player 1 answers Q1 correctly
    expect(engine.submitAnswer('player1', '2')).toBe(true);
    g = store.getState().game;
    expect(g.player1Status).toBe('feedback');
    expect(g.player2Status).toBe('answering'); // Player 2 unaffected
    expect(g.ropePosition).toBe(-1);
    expect(g.player1PullCount).toBe(1);
    expect(g.player2PullCount).toBe(0);

    // Reject duplicate click from Player 1 while in feedback
    expect(engine.submitAnswer('player1', '2')).toBe(false);

    // Advance feedback delay for Player 1 ONLY
    await vi.advanceTimersByTimeAsync(500);
    g = store.getState().game;
    expect(g.player1QuestionIndex).toBe(1); // Player 1 -> Q2
    expect(g.player2QuestionIndex).toBe(0); // Player 2 MUST still be on Q1!

    // Event 2: Player 2 answers Q1 incorrectly
    expect(engine.submitAnswer('player2', '99')).toBe(true);
    g = store.getState().game;
    expect(g.ropePosition).toBe(-1); // Rope did NOT move on wrong answer
    expect(g.player2PullCount).toBe(0);
    expect(g.player2Feedback.status).toBe('incorrect');
    expect(g.player2Feedback.correctAnswer).toBe('2');

    await vi.advanceTimersByTimeAsync(800);
    g = store.getState().game;
    expect(g.player1QuestionIndex).toBe(1); // Player 1 still Q2
    expect(g.player2QuestionIndex).toBe(1); // Player 2 -> Q2

    // Event 3: Player 2 answers Q2 correctly and moves ahead to Q3 while Player 1 stays on Q2
    expect(engine.submitAnswer('player2', '4')).toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    g = store.getState().game;
    expect(g.player2QuestionIndex).toBe(2); // Q3
    expect(g.player1QuestionIndex).toBe(1); // Q2
    expect(g.ropePosition).toBe(0); // -1 + 1 = 0
  });

  it('runs independent per-player 20s timers and pauses/resumes cleanly', async () => {
    await initPlayingEngine(makeMockQuestions(6), { questionDurationSec: 5 });

    // Tick 3 seconds: both drop from 5 -> 2
    await vi.advanceTimersByTimeAsync(3000);
    let g = store.getState().game;
    expect(g.player1TimerRemaining).toBe(2);
    expect(g.player2TimerRemaining).toBe(2);

    // Player 1 answers Q1 -> stops P1 timer, P2 keeps ticking
    engine.submitAnswer('player1', '2');
    await vi.advanceTimersByTimeAsync(2000);

    // After 2s: P1 advanced and reset to 5 (minus elapsed ~1.5s), P2 timed out on Q1!
    g = store.getState().game;
    expect(g.player2Feedback?.status).toBe('timeout');
    expect(g.player2PullCount).toBe(0);

    // Pause match: timers freeze completely
    engine.pauseGame();
    const pausedSnapshot = store.getState().game;
    expect(pausedSnapshot.isPaused).toBe(true);
    expect(pausedSnapshot.gameStatus).toBe('paused');
    expect(engine.submitAnswer('player1', '4')).toBe(false);

    await vi.advanceTimersByTimeAsync(5000);
    expect(store.getState().game.player1TimerRemaining).toBe(pausedSnapshot.player1TimerRemaining);

    // Resume match
    engine.resumeGame();
    expect(store.getState().game.gameStatus).toBe('playing');
    expect(store.getState().game.isPaused).toBe(false);
  });

  it('completes match immediately when losing boundary is crossed and blocks further input', async () => {
    await initPlayingEngine(makeMockQuestions(10), { winThreshold: 3 });

    engine.submitAnswer('player1', '2');
    await vi.advanceTimersByTimeAsync(500);
    engine.submitAnswer('player1', '4');
    await vi.advanceTimersByTimeAsync(500);
    engine.submitAnswer('player1', '6');

    const g = store.getState().game;
    expect(g.ropePosition).toBe(-3);
    expect(g.gameStatus).toBe('completed');
    expect(g.winner).toBe('player1');
    expect(g.winReason).toBe('boundary_crossed');
    expect(g.player1Status).toBe('locked');
    expect(g.player2Status).toBe('locked');
    expect(mockComplete).toHaveBeenCalledTimes(1);

    // Reject late answer from Player 2 after match ended
    expect(engine.submitAnswer('player2', '2')).toBe(false);
  });

  it('handles question exhaustion safely and declares draw when final ropePosition is 0', async () => {
    await initPlayingEngine(makeMockQuestions(1), { winThreshold: 5, reserveExhausted: true });

    // Both miss Q1 -> ropePosition stays 0 -> Player 1 advances past end -> safe draw
    engine.submitAnswer('player1', '99');
    await vi.advanceTimersByTimeAsync(800);

    const g = store.getState().game;
    expect(g.gameStatus).toBe('completed');
    expect(g.winner).toBe('draw');
    expect(g.winReason).toBe('questions_exhausted');
    expect(mockComplete).toHaveBeenCalledWith(
      'match-123',
      expect.objectContaining({ winner: 'draw', winReason: 'questions_exhausted' })
    );
  });

  it('restarts match cleanly resetting all counters, rope position, and question indexes', async () => {
    await initPlayingEngine();
    engine.submitAnswer('player1', '2');
    await vi.advanceTimersByTimeAsync(500);
    expect(store.getState().game.player1PullCount).toBe(1);

    await engine.restartMatch();
    await vi.advanceTimersByTimeAsync(1000);
    const restarted = store.getState().game;
    expect(restarted.player1QuestionIndex).toBe(0);
    expect(restarted.player2QuestionIndex).toBe(0);
    expect(restarted.player1PullCount).toBe(0);
    expect(restarted.player2PullCount).toBe(0);
    expect(restarted.ropePosition).toBe(0);
    expect(restarted.player1Answers).toHaveLength(0);
  });
});
