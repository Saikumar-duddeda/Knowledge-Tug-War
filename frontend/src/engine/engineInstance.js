import { store } from '../store/store';
import { GameEngine } from './GameEngine';
import { soundEffects } from './soundEffects';

soundEffects.setMuted(store.getState().preferences.isMuted);

store.subscribe(() => {
  soundEffects.setMuted(store.getState().preferences.isMuted);
});

export const gameEngine = new GameEngine(store);
