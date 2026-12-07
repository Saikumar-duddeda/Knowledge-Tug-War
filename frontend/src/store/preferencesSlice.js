import { createSlice } from '@reduxjs/toolkit';

const MUTE_KEY = 'knowledge_tug_muted';
const HISTORY_KEY = 'knowledge_tug_recent_matches';

function loadMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadRecentMatches() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: {
    isMuted: loadMuted(),
    recentMatches: loadRecentMatches(),
  },
  reducers: {
    toggleMute(state) {
      state.isMuted = !state.isMuted;
      try {
        localStorage.setItem(MUTE_KEY, String(state.isMuted));
      } catch {
        // Ignore storage quota errors
      }
    },
    addLocalMatchHistory(state, action) {
      const entry = action.payload;
      if (!entry) return;
      const deduped = state.recentMatches.filter((m) => m.id !== entry.id);
      state.recentMatches = [entry, ...deduped].slice(0, 10);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(state.recentMatches));
      } catch {
        // Ignore storage quota errors
      }
    },
    clearLocalMatchHistory(state) {
      state.recentMatches = [];
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch {
        // Ignore storage errors
      }
    },
  },
});

export const { toggleMute, addLocalMatchHistory, clearLocalMatchHistory } =
  preferencesSlice.actions;

export default preferencesSlice.reducer;
