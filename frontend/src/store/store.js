import { configureStore } from '@reduxjs/toolkit';
import gameReducer from './gameSlice';
import preferencesReducer from './preferencesSlice';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      game: gameReducer,
      preferences: preferencesReducer,
    },
    preloadedState,
  });
}

export const store = createAppStore();
