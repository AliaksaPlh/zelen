import { z } from 'zod';

// Local preference until there is an account. Separate from the cart.
const storageKey = 'zelen-favorites';
const favoritesChangeEvent = 'zelen-favorites-change';

const favoriteIdsSchema = z.array(z.string().min(1));

// Stable reference for the server render and the first hydration pass.
const serverFavoriteIds: string[] = [];
let clientSnapshot: string[] = serverFavoriteIds;
let lastRaw: string | null | undefined;

function parseFavoriteIds(raw: string | null): string[] {
  if (raw === null) return [];
  try {
    const parsed = favoriteIdsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function getServerFavoriteIds(): string[] {
  return serverFavoriteIds;
}

// Same array until storage changes, so useSyncExternalStore does not loop.
export function getFavoriteIdsSnapshot(): string[] {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    return clientSnapshot;
  }
  if (raw === lastRaw) return clientSnapshot;
  lastRaw = raw;
  clientSnapshot = parseFavoriteIds(raw);
  return clientSnapshot;
}

export function readFavoriteIds(): string[] {
  return getFavoriteIdsSnapshot();
}

export function writeFavoriteIds(ids: string[]) {
  const unique = [...new Set(ids)];
  const raw = JSON.stringify(unique);
  window.localStorage.setItem(storageKey, raw);
  lastRaw = raw;
  clientSnapshot = unique;
  window.dispatchEvent(new Event(favoritesChangeEvent));
}

export function subscribeToFavorites(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(favoritesChangeEvent, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(favoritesChangeEvent, onChange);
  };
}
