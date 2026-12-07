import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../store/store';
import { resetGameToIdle } from '../store/gameSlice';
import { gameEngine } from '../engine/engineInstance';
import { AppRoutes } from '../App';

// Mock TugGame canvas for jsdom (Phaser WebGL/Canvas is verified separately in live Chrome)
vi.mock('../game/TugGame', () => ({
  TugGame: () => <div data-testid="mock-phaser-canvas">Phaser Arena</div>,
}));

const MOCK_QUESTIONS = Array.from({ length: 12 }, (_, idx) => ({
  questionId: `E2E-${idx + 1}`,
  subject: 'Mathematics',
  topic: 'Arithmetic',
  difficulty: 'easy',
  gradeLevel: 'Class 4',
  question: `E2E Question ${idx + 1}: What is ${idx + 2} + ${idx + 3}?`,
  options: [String(idx * 2 + 5), '991', '992', '993'],
  correctAnswer: String(idx * 2 + 5),
  explanation: `${idx + 2} + ${idx + 3} equals ${idx * 2 + 5}.`,
}));

describe('Full Two-Player End-to-End Application Flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    gameEngine.cleanup();
    store.dispatch(resetGameToIdle());

    // Speed up engine timers cleanly for full-match simulation
    gameEngine.delays.countdownStepMs = 50;
    gameEngine.delays.correctFeedbackMs = 200;
    gameEngine.delays.incorrectFeedbackMs = 300;

    // Mock fetch for /api/subjects, /api/matches/history, /api/matches, /complete
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts) => {
        if (String(url).includes('/api/subjects')) {
          return {
            ok: true,
            json: async () => ({
              success: true,
              subjects: [
                {
                  slug: 'mathematics',
                  subjectName: 'Mathematics',
                  description: 'Numbers and puzzles',
                  color: '#2563EB',
                  questionCounts: { total: 110 },
                },
              ],
            }),
          };
        }
        if (String(url).includes('/api/matches/history')) {
          return { ok: true, json: async () => ({ success: true, matches: [] }) };
        }
        if (String(url).endsWith('/api/matches') && opts?.method === 'POST') {
          return {
            ok: true,
            json: async () => ({
              success: true,
              match: { _id: 'e2e-match-1' },
              questions: MOCK_QUESTIONS,
              reserveExhausted: true,
            }),
          };
        }
        if (String(url).includes('/complete')) {
          return { ok: true, json: async () => ({ success: true, match: { matchStatus: 'completed' } }) };
        }
        return { ok: true, json: async () => ({ success: true }) };
      })
    );
  });

  afterEach(() => {
    gameEngine.cleanup();
    gameEngine.delays.countdownStepMs = 800;
    gameEngine.delays.correctFeedbackMs = 1000;
    gameEngine.delays.incorrectFeedbackMs = 1700;
    store.dispatch(resetGameToIdle());
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('plays from Home -> Setup validation -> Countdown -> Independent 2-Player Arena -> Pause/Resume -> Victory -> Play Again', async () => {
    render(
      <React.StrictMode>
        <Provider store={store}>
          <MemoryRouter initialEntries={['/']}>
            <AppRoutes />
          </MemoryRouter>
        </Provider>
      </React.StrictMode>
    );

    // 1. Home page renders Hero and Difficulty cards
    expect(screen.getByText(/Learn Through Play/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Select EASY/i }));

    // 2. Player Setup validation & entry
    expect(screen.getByText(/Step Onto the Field/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^PLAY$/i }));
    expect(screen.getByText('Please enter a name for Player 1.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a name for Player 2.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Player 1 Name'), { target: { value: 'Sai' } });
    fireEvent.change(screen.getByLabelText('Player 2 Name'), { target: { value: 'Maya' } });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^PLAY$/i }));
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      await vi.dynamicImportSettled();
    });

    // 3. Countdown finishes -> active gameplay
    expect(screen.getByTestId('mock-phaser-canvas')).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(400);
      await Promise.resolve();
    });
    expect(store.getState().game.gameStatus).toBe('playing');

    // 4. Independent Play: Player 1 answers Q1 correctly, Player 2 stays on Q1
    fireEvent.click(screen.getByRole('button', { name: 'Sai option A: 5' }));
    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(store.getState().game.player1QuestionIndex).toBe(1);
    expect(store.getState().game.player2QuestionIndex).toBe(0);
    expect(store.getState().game.ropePosition).toBe(-1);

    // Player 2 answers Q1 wrongly -> rope stays -1, Player 2 advances to Q2
    fireEvent.click(screen.getByRole('button', { name: 'Maya option B: 991' }));
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(store.getState().game.player2QuestionIndex).toBe(1);
    expect(store.getState().game.ropePosition).toBe(-1);

    // 5. Pause & Resume
    fireEvent.click(screen.getByRole('button', { name: /Pause/i }));
    expect(screen.getByText('PAUSED')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /RESUME MATCH/i }));
    expect(screen.queryByText('PAUSED')).not.toBeInTheDocument();

    // 6. Player 1 scores 4 more correct pulls (Q2..Q5) to reach -5 and win!
    for (let qIdx = 1; qIdx <= 4; qIdx += 1) {
      const correct = String(qIdx * 2 + 5);
      fireEvent.click(screen.getByRole('button', { name: `Sai option A: ${correct}` }));
      await act(async () => {
        vi.advanceTimersByTime(250);
      });
    }

    expect(store.getState().game.gameStatus).toBe('completed');
    expect(store.getState().game.winner).toBe('player1');

    // 7. Transition to ResultsPage after brief victory banner
    await act(async () => {
      vi.advanceTimersByTime(1500);
    });
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    expect(screen.getByText('SAI WINS!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /PLAY AGAIN/i })).toBeInTheDocument();

    // 8. Click PLAY AGAIN -> starts fresh match
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /PLAY AGAIN/i }));
      await Promise.resolve();
    });
    expect(store.getState().game.ropePosition).toBe(0);
    expect(store.getState().game.player1PullCount).toBe(0);
    expect(store.getState().game.player2PullCount).toBe(0);
  });
});
