import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { useSelector } from 'react-redux';
import { createTugGameConfig } from './gameConfig';

/**
 * Single-instance React <-> Phaser 3 bridge.
 * Forwards authoritative Redux state into TugScene without duplicating game rules or creating extra instances.
 */
export function TugGame() {
  const containerRef = useRef(null);
  const phaserGameRef = useRef(null);

  const ropePosition = useSelector((state) => state.game.ropePosition);
  const winThreshold = useSelector((state) => state.game.winThreshold);
  const gameStatus = useSelector((state) => state.game.gameStatus);
  const isPaused = useSelector((state) => state.game.isPaused);
  const winner = useSelector((state) => state.game.winner);
  const player1Avatar = useSelector((state) => state.game.player1.avatar);
  const player2Avatar = useSelector((state) => state.game.player2.avatar);
  const player1PullCount = useSelector((state) => state.game.player1PullCount);
  const player2PullCount = useSelector((state) => state.game.player2PullCount);

  const latestStateRef = useRef({
    ropePosition,
    winThreshold,
    gameStatus,
    isPaused,
    winner,
    player1Avatar,
    player2Avatar,
    player1PullCount,
    player2PullCount,
  });

  latestStateRef.current = {
    ropePosition,
    winThreshold,
    gameStatus,
    isPaused,
    winner,
    player1Avatar,
    player2Avatar,
    player1PullCount,
    player2PullCount,
  };

  useEffect(() => {
    const parentEl = containerRef.current;
    if (!parentEl || phaserGameRef.current) return undefined;

    const config = createTugGameConfig(parentEl, latestStateRef.current);
    const game = new Phaser.Game(config);
    phaserGameRef.current = game;

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (!phaserGameRef.current || !parentEl) return;
        const w = parentEl.clientWidth;
        const h = parentEl.clientHeight;
        if (w > 0 && h > 0) {
          phaserGameRef.current.scale.resize(w, h);
        }
      });
      resizeObserver.observe(parentEl);
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const game = phaserGameRef.current;
    if (!game) return;
    game.registry.set('initialMatchState', latestStateRef.current);
    const scene = game.scene.getScene('TugScene');
    if (scene && scene.sys && scene.sys.isActive()) {
      scene.applyGameState(latestStateRef.current);
    }
  }, [
    ropePosition,
    winThreshold,
    gameStatus,
    isPaused,
    winner,
    player1Avatar,
    player2Avatar,
    player1PullCount,
    player2PullCount,
  ]);

  return (
    <div
      ref={containerRef}
      className="tw-w-full tw-h-full tw-min-h-[140px] tw-rounded-2xl tw-overflow-hidden tw-border-2 tw-border-slate-200 tw-shadow-inner tw-bg-sky-200"
      aria-label="Animated Tug-of-War Arena"
    />
  );
}
