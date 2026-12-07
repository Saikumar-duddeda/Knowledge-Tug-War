import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RotateCcw, Home, Loader2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { WinnerScreen } from '../components/WinnerScreen';
import { ResultStatistics } from '../components/ResultStatistics';
import { gameEngine } from '../engine/engineInstance';

export function ResultsPage() {
  const navigate = useNavigate();
  const game = useSelector((state) => state.game);
  const [restarting, setRestarting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (restarting) return;
    if (
      game.gameStatus !== 'completed' &&
      game.gameStatus !== 'loading' &&
      game.gameStatus !== 'countdown'
    ) {
      navigate('/', { replace: true });
    }
  }, [game.gameStatus, restarting, navigate]);

  if (game.gameStatus !== 'completed' || !game.winner) {
    return null;
  }

  const durationSec =
    game.matchStartTime && game.matchEndTime
      ? Math.max(1, Math.round((game.matchEndTime - game.matchStartTime) / 1000))
      : 0;

  const handlePlayAgain = async () => {
    setRestarting(true);
    setError('');
    try {
      await gameEngine.restartMatch();
      navigate('/play');
    } catch (err) {
      setError(err.message || 'Could not start a new match');
    } finally {
      setRestarting(false);
    }
  };

  const handleBackToHome = () => {
    gameEngine.exitToHome();
    navigate('/');
  };

  return (
    <div className="tw-min-h-screen tw-flex tw-flex-col tw-bg-gradient-to-b tw-from-amber-50/70 tw-via-white tw-to-blue-50/50">
      <ConfettiCanvas />
      <Navbar />

      <main className="container-lg py-5 tw-relative tw-z-20 tw-flex-1">
        <WinnerScreen
          winner={game.winner}
          winReason={game.winReason}
          player1={game.player1}
          player2={game.player2}
        />

        <ResultStatistics
          player1={game.player1}
          player2={game.player2}
          player1CorrectCount={game.player1CorrectCount}
          player2CorrectCount={game.player2CorrectCount}
          player1PullCount={game.player1PullCount}
          player2PullCount={game.player2PullCount}
          player1Answers={game.player1Answers}
          player2Answers={game.player2Answers}
          difficulty={game.selectedDifficulty}
          durationSec={durationSec}
          winner={game.winner}
        />

        {error && (
          <div className="alert alert-danger mt-4 text-center tw-font-bold" role="alert">
            {error}
          </div>
        )}

        <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-center tw-gap-3 tw-mt-8">
          <button
            type="button"
            disabled={restarting}
            onClick={handlePlayAgain}
            className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-2 tw-px-8 tw-py-3.5 tw-rounded-2xl tw-bg-amber-500 hover:tw-bg-amber-400 tw-text-slate-950 tw-font-extrabold tw-text-lg tw-border-0 tw-shadow-tactileGold"
          >
            {restarting ? (
              <>
                <Loader2 size={20} className="tw-animate-spin" />
                <span>Starting New Match...</span>
              </>
            ) : (
              <>
                <RotateCcw size={20} />
                <span>PLAY AGAIN</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBackToHome}
            className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-2 tw-px-7 tw-py-3.5 tw-rounded-2xl tw-bg-white hover:tw-bg-slate-50 tw-text-slate-800 tw-font-extrabold tw-text-lg tw-border-2 tw-border-slate-300"
          >
            <Home size={20} />
            <span>BACK TO HOME</span>
          </button>
        </div>
      </main>
    </div>
  );
}
