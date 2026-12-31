// Translations and tafsirs that ship inside the app (public/data/bundled),
// built by scripts/build-tanzil-bundles.mjs from tanzil.net. They are always
// available offline and are not offered as downloads.
export const BUNDLED_TRANSLATION_IDS = [19, 20, 22, 203, 9001, 9002, 234, 54, 9003];
export const BUNDLED_TAFSIR_IDS = [16];

const cache = new Map<string, Promise<any | null>>();

/** Reads a bundled JSON file shipped with the app; null if it is not bundled. */
export function readBundled<T>(relativePath: string): Promise<T | null> {
  let p = cache.get(relativePath);
  if (!p) {
    p = fetch(`/data/bundled/${relativePath}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    cache.set(relativePath, p);
  }
  return p;
}
