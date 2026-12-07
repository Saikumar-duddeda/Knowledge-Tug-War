import Phaser from 'phaser';
import { TugScene } from './scenes/TugScene';

export function createTugGameConfig(parentElement, initialState) {
  return {
    type: Phaser.AUTO,
    parent: parentElement,
    width: parentElement.clientWidth || 480,
    height: parentElement.clientHeight || 360,
    backgroundColor: '#BAE6FD',
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [TugScene],
    callbacks: {
      preBoot: (game) => {
        game.registry.set('initialMatchState', initialState);
      },
    },
  };
}
