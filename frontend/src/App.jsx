import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { PlayerSetupPage } from './pages/PlayerSetupPage';
import { gameEngine } from './engine/engineInstance';

const loadGameArenaPage = () =>
  import('./pages/GameArenaPage').then((m) => ({ default: m.GameArenaPage }));
const loadResultsPage = () =>
  import('./pages/ResultsPage').then((m) => ({ default: m.ResultsPage }));

const GameArenaPage = lazy(loadGameArenaPage);
const ResultsPage = lazy(loadResultsPage);

export function prefetchArenaBundle() {
  loadGameArenaPage().catch(() => {});
  loadResultsPage().catch(() => {});
}

function PageLoader() {
  return (
    <div className="tw-min-h-screen tw-flex tw-items-center tw-justify-center tw-bg-slate-50">
      <div className="tw-text-center">
        <div className="spinner-border text-primary tw-mb-2" role="status" aria-hidden="true" />
        <div className="kt-display tw-font-bold tw-text-slate-700">Loading Arena...</div>
      </div>
    </div>
  );
}

function RouteLifecycleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname !== '/play' && gameEngine.getState().gameStatus !== 'completed') {
      gameEngine.cleanup();
    }
  }, [pathname]);

  useEffect(() => {
    // Warm the Phaser Arena & Results bundles while the user is on Home / Setup
    const timer = setTimeout(() => {
      prefetchArenaBundle();
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  return null;
}

export function AppRoutes() {
  return (
    <>
      <RouteLifecycleManager />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/setup" element={<PlayerSetupPage />} />
          <Route path="/play" element={<GameArenaPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
