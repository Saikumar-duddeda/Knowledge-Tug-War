import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Smartphone } from 'lucide-react';
import { GameHeader } from '../components/GameHeader';
import { PlayerPanel } from '../components/PlayerPanel';
import { GameArena } from '../components/GameArena';
import { PauseModal } from '../components/PauseModal';
import { gameEngine } from '../engine/engineInstance';

export function GameArenaPage() {
  const navigate = useNavigate();
  const gameStatus = useSelector((state) => state.game.gameStatus);
  const countdownValue = useSelector((state) => state.game.countdownValue);
  const isPaused = useSelector((state) => state.game.isPaused);
  const winner = useSelector((state) => state.game.winner);
  const matchError = useSelector((state) => state.game.error);
  const player1Name = useSelector((state) => state.game.player1.name);
  const player2Name = useSelector((state) => state.game.player2.name);
  const questionCount = useSelector((state) => state.game.questionSequence.length);

  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissedPortraitPrompt, setDismissedPortraitPrompt] = useState(false);
  const isQuittingRef = React.useRef(false);

  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerWidth <= 820 && window.innerHeight > window.innerWidth;
      setIsPortraitMobile(portrait);
      if (!portrait) {
        setDismissedPortraitPrompt(false);
      }
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  useEffect(() => {
    if (isQuittingRef.current) return;
    if (gameStatus === 'idle' && questionCount === 0) {
      navigate('/setup', { replace: true });
    }
  }, [gameStatus, questionCount, navigate]);

  useEffect(() => {
    if (gameStatus !== 'completed') return undefined;
    const timer = setTimeout(() => {
      navigate('/results', { replace: true });
    }, 1050);
    return () => clearTimeout(timer);
  }, [gameStatus, navigate]);

  const handleQuitHome = () => {
    isQuittingRef.current = true;
    navigate('/', { replace: true });
    gameEngine.exitToHome();
  };

  const winnerDisplayName =
    winner === 'player1' ? player1Name : winner === 'player2' ? player2Name : 'Both Players';

  return (
    <div className="kt-arena-shell">
      <GameHeader />

      <main className="kt-arena-grid">
        <div className="kt-zone-p1 tw-min-h-0">
          <PlayerPanel playerKey="player1" />
        </div>

        <div className="kt-zone-arena tw-min-h-0">
          <GameArena />
        </div>

        <div className="kt-zone-p2 tw-min-h-0">
          <PlayerPanel playerKey="player2" />
        </div>
      </main>

      {/* Countdown Overlay: 3, 2, 1, GO! */}
      {gameStatus === 'countdown' && (
        <div
          className="tw-fixed tw-inset-0 tw-z-40 tw-bg-slate-950/60 tw-backdrop-blur-sm tw-flex tw-items-center tw-justify-center tw-p-4"
          role="status"
          aria-live="assertive"
        >
          <div className="tw-rounded-3xl tw-bg-white tw-px-10 tw-py-8 tw-shadow-2xl text-center tw-border-4 tw-border-amber-400">
            <div className="tw-text-sm tw-font-extrabold tw-uppercase tw-tracking-widest tw-text-slate-500 tw-mb-2">
              Get Ready to Pull!
            </div>
            <div className="kt-display tw-text-7xl tw-font-bold tw-text-amber-500">
              {countdownValue > 0 ? countdownValue : 'GO!'}
            </div>
          </div>
        </div>
      )}

      {/* Brief Arena Victory Banner before Results Page */}
      {gameStatus === 'completed' && (
        <div
          className="tw-fixed tw-inset-0 tw-z-40 tw-flex tw-items-center tw-justify-center tw-px-4 tw-pointer-events-none"
          role="status"
          aria-live="polite"
        >
          <div className="tw-rounded-2xl tw-bg-amber-400 tw-text-slate-950 tw-px-6 tw-py-3.5 tw-shadow-2xl tw-border-4 tw-border-white kt-display tw-text-2xl sm:tw-text-4xl tw-font-bold">
            {winner === 'draw' ? "IT'S A DRAW!" : `${winnerDisplayName} WINS THE TUG!`}
          </div>
        </div>
      )}

      {/* Friendly Rotate-to-Landscape Prompt on Narrow Portrait Screens */}
      {isPortraitMobile && !dismissedPortraitPrompt && (
        <div
          className="tw-fixed tw-inset-0 tw-z-50 tw-bg-slate-950/75 tw-backdrop-blur-sm tw-flex tw-items-center tw-justify-center tw-p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rotate-prompt-title"
        >
          <div className="tw-w-full tw-max-w-sm tw-rounded-3xl tw-bg-white tw-p-6 text-center tw-shadow-2xl">
            <div className="tw-inline-flex tw-items-center tw-justify-center tw-w-14 tw-h-14 tw-rounded-2xl tw-bg-blue-100 tw-text-blue-600 tw-mb-3">
              <Smartphone size={30} className="tw-rotate-90" />
            </div>
            <h2 id="rotate-prompt-title" className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900 tw-mb-2">
              Rotate for Best Play!
            </h2>
            <p className="tw-text-sm tw-font-semibold tw-text-slate-600 tw-mb-4">
              Turning your phone sideways (landscape) puts Player 1, the Tug-of-War Arena, and Player 2 side by side!
            </p>
            <button
              type="button"
              onClick={() => setDismissedPortraitPrompt(true)}
              className="kt-touch-btn tw-w-full tw-py-3 tw-rounded-xl tw-bg-blue-600 tw-text-white tw-font-extrabold tw-border-0"
            >
              Continue in Portrait
            </button>
          </div>
        </div>
      )}

      <PauseModal
        isOpen={isPaused}
        onResume={() => gameEngine.resumeGame()}
        onRestart={() => gameEngine.restartMatch()}
        onQuitHome={handleQuitHome}
      />

      {gameStatus === 'error' && (
        <div
          className="tw-fixed tw-inset-0 tw-z-50 tw-bg-slate-950/70 tw-flex tw-items-center tw-justify-center tw-p-4"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="tw-w-full tw-max-w-sm tw-rounded-3xl tw-bg-white tw-p-6 text-center tw-shadow-2xl">
            <h2 className="kt-display tw-text-2xl tw-font-bold tw-text-rose-700 tw-mb-2">
              Match Connection Error
            </h2>
            <p className="tw-text-sm tw-font-semibold tw-text-slate-600 tw-mb-4">
              {matchError || 'Could not load match questions.'}
            </p>
            <div className="tw-flex tw-gap-2">
              <button
                type="button"
                onClick={handleQuitHome}
                className="kt-touch-btn tw-flex-1 tw-py-2.5 tw-rounded-xl tw-bg-slate-100 tw-text-slate-800 tw-font-bold tw-border-0"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => gameEngine.restartMatch().catch(() => {})}
                className="kt-touch-btn tw-flex-1 tw-py-2.5 tw-rounded-xl tw-bg-blue-600 tw-text-white tw-font-extrabold tw-border-0"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
