import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Play, Swords, Loader2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { PlayerSetupCard } from '../components/PlayerSetupCard';
import { setSelectedDifficulty, setPlayerProfiles } from '../store/gameSlice';
import { gameEngine } from '../engine/engineInstance';

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy (Classes 1–5)', color: 'tw-bg-emerald-600 tw-text-white' },
  { id: 'medium', label: 'Medium (Classes 6–8)', color: 'tw-bg-blue-600 tw-text-white' },
  { id: 'hard', label: 'Hard (Class 9–10+)', color: 'tw-bg-rose-600 tw-text-white' },
];

export function PlayerSetupPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedDifficulty = useSelector((state) => state.game.selectedDifficulty);
  const storedP1 = useSelector((state) => state.game.player1);
  const storedP2 = useSelector((state) => state.game.player2);

  const [p1Name, setP1Name] = useState(storedP1.name || '');
  const [p1Avatar, setP1Avatar] = useState(storedP1.avatar || 'astro');
  const [p2Name, setP2Name] = useState(storedP2.name || '');
  const [p2Avatar, setP2Avatar] = useState(storedP2.avatar || 'dino');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const t1 = p1Name.trim();
    const t2 = p2Name.trim();

    if (!t1) {
      nextErrors.p1 = 'Please enter a name for Player 1.';
    } else if (t1.length > 24) {
      nextErrors.p1 = 'Name must be 24 characters or fewer.';
    }

    if (!t2) {
      nextErrors.p2 = 'Please enter a name for Player 2.';
    } else if (t2.length > 24) {
      nextErrors.p2 = 'Name must be 24 characters or fewer.';
    }

    if (t1 && t2 && t1.toLowerCase() === t2.toLowerCase()) {
      nextErrors.p2 = 'Choose a distinct name from Player 1 so you can tell winners apart!';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePlay = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const player1 = { name: p1Name.trim(), avatar: p1Avatar, team: 'blue' };
    const player2 = { name: p2Name.trim(), avatar: p2Avatar, team: 'red' };

    dispatch(setPlayerProfiles({ player1, player2 }));
    setIsStarting(true);

    try {
      await gameEngine.startNewMatch({
        player1,
        player2,
        difficulty: selectedDifficulty,
      });
      navigate('/play');
    } catch (err) {
      setSubmitError(err.message || 'Unable to start the match. Please check the backend server.');
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="tw-min-h-screen tw-flex tw-flex-col tw-bg-gradient-to-b tw-from-slate-50 tw-to-blue-50/40">
      <Navbar />
      <main className="container-lg py-4 py-md-5 tw-flex-1">
        <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-3 tw-mb-5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="kt-touch-btn tw-inline-flex tw-items-center tw-gap-2 tw-px-4 tw-py-2 tw-rounded-xl tw-bg-white tw-border tw-border-slate-300 tw-text-slate-700 tw-font-bold tw-text-sm"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>

          <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-2">
            <span className="tw-text-xs tw-font-extrabold tw-uppercase tw-text-slate-500 tw-mr-1">
              Difficulty:
            </span>
            {DIFFICULTIES.map((d) => {
              const active = selectedDifficulty === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => dispatch(setSelectedDifficulty(d.id))}
                  className={`kt-touch-btn tw-px-3.5 tw-py-1.5 tw-rounded-full tw-text-xs tw-font-extrabold tw-border ${
                    active
                      ? `${d.color} tw-border-transparent tw-shadow-sm`
                      : 'tw-bg-white tw-text-slate-700 tw-border-slate-300'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-center tw-mb-6">
          <h1 className="kt-display tw-text-3xl sm:tw-text-4xl tw-font-bold tw-text-slate-900 tw-mb-1">
            Step Onto the Field!
          </h1>
          <p className="tw-text-slate-600 tw-font-semibold tw-mb-0">
            Both players play on this same screen. Enter names and choose your avatars.
          </p>
        </div>

        <form onSubmit={handlePlay} noValidate>
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-5">
              <PlayerSetupCard
                playerNumber={1}
                team="blue"
                name={p1Name}
                avatar={p1Avatar}
                error={errors.p1}
                onNameChange={(val) => {
                  setP1Name(val);
                  if (errors.p1) setErrors((prev) => ({ ...prev, p1: undefined }));
                }}
                onAvatarChange={setP1Avatar}
              />
            </div>

            <div className="col-lg-2 d-flex align-items-center justify-content-center">
              <div className="tw-inline-flex tw-flex-col tw-items-center tw-gap-1 tw-py-2">
                <div className="tw-w-14 tw-h-14 tw-rounded-full tw-bg-amber-400 tw-text-slate-950 tw-flex tw-items-center tw-justify-center tw-shadow-md tw-border-4 tw-border-white">
                  <Swords size={26} />
                </div>
                <span className="kt-display tw-font-bold tw-text-slate-500 tw-text-sm">VS</span>
              </div>
            </div>

            <div className="col-lg-5">
              <PlayerSetupCard
                playerNumber={2}
                team="red"
                name={p2Name}
                avatar={p2Avatar}
                error={errors.p2}
                onNameChange={(val) => {
                  setP2Name(val);
                  if (errors.p2) setErrors((prev) => ({ ...prev, p2: undefined }));
                }}
                onAvatarChange={setP2Avatar}
              />
            </div>
          </div>

          {submitError && (
            <div className="alert alert-danger mt-4 text-center tw-font-bold" role="alert">
              {submitError}
            </div>
          )}

          <div className="text-center tw-mt-8">
            <button
              type="submit"
              disabled={isStarting}
              className="kt-touch-btn tw-inline-flex tw-items-center tw-justify-center tw-gap-3 tw-px-10 tw-py-4 tw-rounded-2xl tw-bg-amber-500 hover:tw-bg-amber-400 disabled:tw-opacity-70 tw-text-slate-950 tw-font-extrabold tw-text-xl tw-border-0 tw-shadow-tactileGold"
            >
              {isStarting ? (
                <>
                  <Loader2 size={24} className="tw-animate-spin" />
                  <span>Preparing Match...</span>
                </>
              ) : (
                <>
                  <Play size={24} fill="currentColor" />
                  <span>PLAY</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
