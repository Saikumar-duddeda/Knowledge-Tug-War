import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../store/store';
import {
  initializeMatch,
  beginPlaying,
  resetGameToIdle,
} from '../store/gameSlice';
import { PlayerPanel } from '../components/PlayerPanel';
import { gameEngine } from '../engine/engineInstance';

const SAMPLE_QUESTIONS = [
  {
    questionId: 'UI-Q1',
    subject: 'Mathematics',
    topic: 'Multiplication',
    difficulty: 'easy',
    gradeLevel: 'Class 3',
    question: 'What is 12 × 8?',
    options: ['96', '84', '88', '104'],
    correctAnswer: '96',
    explanation: '12 multiplied by 8 equals 96.',
  },
  {
    questionId: 'UI-Q2',
    subject: 'Science',
    topic: 'Solar System',
    difficulty: 'easy',
    gradeLevel: 'Class 3',
    question: 'Which planet is known as the Red Planet?',
    options: ['Mars', 'Venus', 'Jupiter', 'Neptune'],
    correctAnswer: 'Mars',
    explanation: 'Mars looks reddish because of iron oxide on its surface.',
  },
];

describe('PlayerPanel DOM Integration — Independent Question Progression', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    gameEngine.cleanup();
    store.dispatch(resetGameToIdle());
    store.dispatch(
      initializeMatch({
        matchId: 'ui-match-1',
        difficulty: 'easy',
        player1: { name: 'Sai', avatar: 'astro', team: 'blue' },
        player2: { name: 'Maya', avatar: 'dino', team: 'red' },
        questions: SAMPLE_QUESTIONS,
        reserveExhausted: true,
        winThreshold: 5,
        questionDurationSec: 20,
      })
    );
    store.dispatch(beginPlaying(Date.now()));
  });

  afterEach(() => {
    gameEngine.cleanup();
    store.dispatch(resetGameToIdle());
    vi.useRealTimers();
  });

  it('advances only Player 1 panel when Player 1 answers, leaving Player 2 on Question 1', async () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <div>
            <PlayerPanel playerKey="player1" />
            <PlayerPanel playerKey="player2" />
          </div>
        </MemoryRouter>
      </Provider>
    );

    // Both panels initially show Question 1
    expect(screen.getAllByText('What is 12 × 8?')).toHaveLength(2);

    // Player 1 clicks the correct answer (96)
    const p1AnswerBtn = screen.getByRole('button', { name: 'Sai option A: 96' });
    fireEvent.click(p1AnswerBtn);

    // Player 1 panel displays feedback & locks its buttons; Player 2 buttons remain enabled
    expect(screen.getByText('Correct! +1 Rope Pull!')).toBeInTheDocument();
    expect(screen.getByText('12 multiplied by 8 equals 96.')).toBeInTheDocument();
    expect(p1AnswerBtn).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Maya option A: 96' })).toBeEnabled();

    // After feedback timer elapses, Player 1 advances to Q2 while Player 2 stays on Q1
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('Which planet is known as the Red Planet?')).toBeInTheDocument();
    expect(screen.getByText('What is 12 × 8?')).toBeInTheDocument();
    expect(store.getState().game.player1QuestionIndex).toBe(1);
    expect(store.getState().game.player2QuestionIndex).toBe(0);
    expect(store.getState().game.ropePosition).toBe(-1);
  });
});
