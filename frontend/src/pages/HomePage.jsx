import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Sprout,
  Rocket,
  Flame,
  CheckSquare,
  Timer,
  Swords,
  Trophy,
  History,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { DifficultyCard } from '../components/DifficultyCard';
import { SubjectSection } from '../components/SubjectSection';
import { Footer } from '../components/Footer';
import { setSelectedDifficulty } from '../store/gameSlice';
import { fetchMatchHistoryApi, getCachedMatchHistory } from '../api/client';

const DIFFICULTY_CARDS = [
  {
    level: 'easy',
    title: 'EASY',
    gradeBadge: 'Classes 1–5',
    description:
      'Fun foundational questions in everyday math, basic science, vocabulary, and nature.',
    subjectsPreview: ['Basic Math', 'Science', 'English', 'EVS', 'GK'],
    icon: <Sprout size={28} />,
    accentClasses: {
      borderSelected: 'tw-border-emerald-500',
      ring: 'tw-ring-emerald-100',
      iconBg: 'tw-bg-emerald-100',
      iconText: 'tw-text-emerald-700',
      badgeBg: 'tw-bg-emerald-50',
      badgeText: 'tw-text-emerald-700',
      ctaBg: 'tw-bg-emerald-600',
      ctaText: 'tw-text-white',
    },
  },
  {
    level: 'medium',
    title: 'MEDIUM',
    gradeBadge: 'Classes 6–8',
    description:
      'Step up to fractions, algebra, physics, chemistry, biology, world geography, and history.',
    subjectsPreview: ['Algebra', 'Physics', 'Chemistry', 'Biology', 'History'],
    icon: <Rocket size={28} />,
    accentClasses: {
      borderSelected: 'tw-border-blue-600',
      ring: 'tw-ring-blue-100',
      iconBg: 'tw-bg-blue-100',
      iconText: 'tw-text-blue-700',
      badgeBg: 'tw-bg-blue-50',
      badgeText: 'tw-text-blue-700',
      ctaBg: 'tw-bg-blue-600',
      ctaText: 'tw-text-white',
    },
  },
  {
    level: 'hard',
    title: 'HARD',
    gradeBadge: 'Class 9–10+',
    description:
      'High-energy challenge featuring trigonometry, genetics, stoichiometry, and logical aptitude.',
    subjectsPreview: ['Quadratics', 'Optics', 'Stoichiometry', 'Reasoning', 'GK'],
    icon: <Flame size={28} />,
    accentClasses: {
      borderSelected: 'tw-border-rose-600',
      ring: 'tw-ring-rose-100',
      iconBg: 'tw-bg-rose-100',
      iconText: 'tw-text-rose-700',
      badgeBg: 'tw-bg-rose-50',
      badgeText: 'tw-text-rose-700',
      ctaBg: 'tw-bg-rose-600',
      ctaText: 'tw-text-white',
    },
  },
];

const HOW_TO_PLAY_STEPS = [
  {
    step: '1',
    title: 'Pick Mode & Players',
    text: 'Choose Easy, Medium, or Hard, then enter Player 1 (Blue) and Player 2 (Red) names.',
    icon: <CheckSquare size={22} className="tw-text-blue-600" />,
  },
  {
    step: '2',
    title: 'Answer Independently',
    text: 'Both players start with the same questions—but each player moves at their own pace without waiting!',
    icon: <Timer size={22} className="tw-text-amber-600" />,
  },
  {
    step: '3',
    title: 'Pull the Shared Rope',
    text: 'Every correct answer earns 1 pull step toward your side. Wrong answers or timeouts do not move the rope.',
    icon: <Swords size={22} className="tw-text-red-600" />,
  },
  {
    step: '4',
    title: 'Cross & Celebrate',
    text: 'Pull the center flag 5 steps past the opponent’s losing boundary to win the tug-of-war trophy!',
    icon: <Trophy size={22} className="tw-text-emerald-600" />,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedDifficulty = useSelector((state) => state.game.selectedDifficulty);
  const localHistory = useSelector((state) => state.preferences.recentMatches);
  const [recentMatches, setRecentMatches] = useState(
    () => getCachedMatchHistory() || localHistory
  );

  useEffect(() => {
    let active = true;
    fetchMatchHistoryApi(6)
      .then((res) => {
        if (active && Array.isArray(res.matches) && res.matches.length > 0) {
          setRecentMatches(res.matches);
        }
      })
      .catch(() => {
        // Keep localStorage recentMatches seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStartPlaying = () => {
    const el = document.getElementById('difficulty-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectDifficulty = (level) => {
    dispatch(setSelectedDifficulty(level));
    navigate('/setup');
  };

  return (
    <div className="tw-min-h-screen tw-flex tw-flex-col">
      <Navbar />
      <main className="tw-flex-1">
        <HeroSection onStartPlaying={handleStartPlaying} />

        {/* Difficulty Selection */}
        <section id="difficulty-section" className="py-5 tw-bg-slate-50">
          <div className="container-lg">
            <div className="text-center tw-max-w-2xl tw-mx-auto tw-mb-8">
              <span className="tw-inline-block tw-px-3 tw-py-1 tw-rounded-full tw-bg-amber-100 tw-text-amber-800 tw-font-extrabold tw-text-xs tw-uppercase tw-tracking-wider tw-mb-2">
                Step 1: Choose Challenge Level
              </span>
              <h2 className="kt-display tw-text-3xl sm:tw-text-4xl tw-font-bold tw-text-slate-900">
                Select Your Arena Difficulty
              </h2>
              <p className="tw-text-slate-600 tw-font-semibold">
                Click any card to enter player names and launch a same-screen match.
              </p>
            </div>

            <div className="row g-4">
              {DIFFICULTY_CARDS.map((card) => (
                <DifficultyCard
                  key={card.level}
                  {...card}
                  isSelected={selectedDifficulty === card.level}
                  onSelect={handleSelectDifficulty}
                />
              ))}
            </div>
          </div>
        </section>

        {/* How To Play & Rules */}
        <section id="how-to-play" className="py-5 tw-bg-white tw-border-t tw-border-slate-200">
          <div className="container-lg">
            <div className="text-center tw-max-w-2xl tw-mx-auto tw-mb-8">
              <span className="tw-inline-block tw-px-3 tw-py-1 tw-rounded-full tw-bg-indigo-50 tw-text-indigo-700 tw-font-extrabold tw-text-xs tw-uppercase tw-tracking-wider tw-mb-2">
                Game Instructions
              </span>
              <h2 className="kt-display tw-text-3xl tw-font-bold tw-text-slate-900">
                How Knowledge Tug Works
              </h2>
            </div>

            <div className="row g-3">
              {HOW_TO_PLAY_STEPS.map((item) => (
                <div key={item.step} className="col-sm-6 col-lg-3">
                  <div className="tw-h-full tw-rounded-2xl tw-p-5 tw-border tw-border-slate-200 tw-bg-slate-50">
                    <div className="tw-flex tw-items-center tw-justify-between tw-mb-3">
                      <span className="tw-inline-flex tw-items-center tw-justify-center tw-w-10 tw-h-10 tw-rounded-xl tw-bg-white tw-shadow-sm">
                        {item.icon}
                      </span>
                      <span className="kt-display tw-text-2xl tw-font-bold tw-text-slate-300">
                        0{item.step}
                      </span>
                    </div>
                    <h3 className="kt-display tw-text-lg tw-font-bold tw-text-slate-900 tw-mb-1.5">
                      {item.title}
                    </h3>
                    <p className="tw-text-sm tw-text-slate-600 tw-font-semibold tw-mb-0">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <SubjectSection />

        {recentMatches.length > 0 && (
          <section className="py-5 tw-bg-slate-50 tw-border-t tw-border-slate-200">
            <div className="container-lg">
              <div className="tw-flex tw-items-center tw-gap-2 tw-mb-4">
                <History size={22} className="tw-text-blue-600" />
                <h2 className="kt-display tw-text-2xl tw-font-bold tw-text-slate-900 tw-mb-0">
                  Recent Arena Matches
                </h2>
              </div>
              <div className="row g-3">
                {recentMatches.slice(0, 6).map((m) => {
                  const key = m._id || m.id;
                  const winnerLabel =
                    m.winner === 'player1'
                      ? `${m.player1Name} Won`
                      : m.winner === 'player2'
                        ? `${m.player2Name} Won`
                        : 'Draw';
                  return (
                    <div key={key} className="col-md-6 col-lg-4">
                      <div className="tw-rounded-2xl tw-bg-white tw-p-4 tw-border tw-border-slate-200 tw-shadow-sm">
                        <div className="tw-flex tw-items-center tw-justify-between tw-mb-2">
                          <span className="tw-text-xs tw-font-extrabold tw-uppercase tw-px-2.5 tw-py-0.5 tw-rounded-full tw-bg-slate-100 tw-text-slate-700">
                            {m.difficulty}
                          </span>
                          <span className="tw-text-xs tw-font-extrabold tw-text-amber-700 tw-bg-amber-50 tw-px-2.5 tw-py-0.5 tw-rounded-full">
                            {winnerLabel}
                          </span>
                        </div>
                        <div className="tw-font-extrabold tw-text-slate-900 tw-text-sm">
                          <span className="tw-text-blue-600">{m.player1Name}</span>{' '}
                          <span className="tw-text-slate-400">vs</span>{' '}
                          <span className="tw-text-red-600">{m.player2Name}</span>
                        </div>
                        <div className="tw-text-xs tw-font-bold tw-text-slate-500 tw-mt-1">
                          Pulls: {m.player1PullCount} – {m.player2PullCount}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
