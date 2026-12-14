import { createSeedState } from '../data/seedData';
import { SkillSwapState } from '../types/skillswap';

const STATE_KEY = 'skillswap_state_v2';
const THEME_KEY = 'skillswap_theme_v1';

export function loadState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) {
      const initial = createSeedState();
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (
      !parsed ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger)
    ) {
      const initial = createSeedState();
      saveState(initial);
      return initial;
    }
    return {
      ...parsed,
      enteredApp: Boolean(parsed.enteredApp),
      rollNumber: parsed.rollNumber || 'SOT26-PWIOI',
    };
  } catch {
    const initial = createSeedState();
    saveState(initial);
    return initial;
  }
}

export function saveState(state: SkillSwapState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
