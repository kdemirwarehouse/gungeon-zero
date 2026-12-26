const KEYS = { highScore: 'gungeon-zero:high-score', muted: 'gungeon-zero:muted' };

/** localStorage can throw (private mode, blocked cookies), so every access is guarded. */
function read(store, key) {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(store, key, value) {
  try {
    store?.setItem(key, value);
  } catch {
    // Persisting is best effort; the game keeps working without it.
  }
}

const defaultStore = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};

export function getHighScore(store = defaultStore()) {
  const value = Number(read(store, KEYS.highScore));
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** Saves the score if it beats the record. Returns true for a new record. */
export function submitScore(score, store = defaultStore()) {
  if (score <= getHighScore(store)) return false;
  write(store, KEYS.highScore, String(score));
  return true;
}

export function isMuted(store = defaultStore()) {
  return read(store, KEYS.muted) === '1';
}

export function setMuted(muted, store = defaultStore()) {
  write(store, KEYS.muted, muted ? '1' : '0');
}
