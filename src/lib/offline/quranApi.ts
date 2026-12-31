// Fetches translation / tafsir text straight from api.quran.com and shapes it
// into the same per-ayah JSON the app already reads (see resolve/*.ts).
// Pure fetch + transform: no Capacitor imports, so scripts can run it in Node.

const API = "https://api.quran.com/api/v4";

export interface AyahEntry {
  text: string;
  coversFrom?: number;
  coversTo?: number;
  footnotes?: string[];
}
export interface TranslationFile { resourceId: number; ayahs: Record<string, AyahEntry> }
export interface TafsirFile { resourceId: number; surah: number; ayahs: Record<string, AyahEntry> }

// A 404 means "no such entry" (e.g. an ayah with no commentary): returns null, no retry.
async function getJson<T>(url: string): Promise<T | null> {
  let last: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return (await res.json()) as T;
    } catch (err) {
      last = err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
  throw last;
}

const stripTags = (s: string) => s.replace(/<[^>]*>?/gm, "");

// Tafheem-ul-Quran (95, 97) carries its commentary as linked footnotes.
const FOOTNOTE_RESOURCES = new Set([95, 97]);

/** One surah of a translation, keyed "surah:ayah". Footnotes are spliced in for Tafheem. */
export async function fetchTranslationSurah(
  resourceId: number,
  surah: number,
  footnoteCache: Map<string, string>
): Promise<Record<string, AyahEntry>> {
  const data = await getJson<{ translations: { verse_key: string; text: string }[] }>(
    `${API}/quran/translations/${resourceId}?chapter_number=${surah}&fields=verse_key`
  );
  if (!data) throw new Error(`No translation ${resourceId} for surah ${surah}`);
  const withFootnotes = FOOTNOTE_RESOURCES.has(resourceId);
  const ayahs: Record<string, AyahEntry> = {};
  for (const t of data.translations) {
    if (!t.text) continue;
    const text = stripTags(t.text.replace(/<sup[^>]*>.*?<\/sup>/g, ""));
    const ids = withFootnotes ? [...t.text.matchAll(/foot_note="?(\d+)/g)].map((m) => m[1]) : [];
    const footnotes: string[] = [];
    for (const id of ids) {
      let note = footnoteCache.get(id);
      if (note === undefined) {
        const f = await getJson<{ foot_note?: { text?: string } }>(`${API}/foot_notes/${id}`);
        note = stripTags(f?.foot_note?.text ?? "");
        footnoteCache.set(id, note);
      }
      if (note) footnotes.push(note);
    }
    ayahs[t.verse_key] = footnotes.length ? { text, footnotes } : { text };
  }
  return ayahs;
}

/**
 * One surah of a tafsir. The chapter endpoint is lossy for ayahs that share one
 * commentary block: the block is keyed on the group's first OR last ayah, and
 * the rest come back as empty rows or not at all. So: empty rows inherit the
 * previous block; ayahs with no row are resolved with per-ayah lookups, using
 * the fact that blocks are contiguous (same text at both ends = same block).
 */
export async function fetchTafsirSurah(resourceId: number, surah: number, versesCount: number): Promise<TafsirFile> {
  const data = await getJson<{ tafsirs: { verse_key: string; text: string }[] }>(
    `${API}/tafsirs/${resourceId}/by_chapter/${surah}?per_page=300`
  );
  if (!data) throw new Error(`No tafsir ${resourceId} for surah ${surah}`);
  const text = new Map<number, string>();
  const emptyRows = new Set<number>();
  for (const t of data.tafsirs) {
    const n = Number(t.verse_key.split(":")[1]);
    if (t.text) text.set(n, t.text);
    else emptyRows.add(n);
  }

  const memo = new Map<number, string>();
  const one = async (n: number) => {
    let t = memo.get(n);
    if (t === undefined) {
      const r = await getJson<{ tafsir?: { text?: string } }>(`${API}/tafsirs/${resourceId}/by_ayah/${surah}:${n}`);
      memo.set(n, (t = r?.tafsir?.text ?? ""));
    }
    return t;
  };
  // Resolve ayahs a..b (all rowless). nextText = text of the row right after b, if any.
  const fill = async (a: number, b: number, nextText?: string): Promise<void> => {
    const ta = await one(a);
    const whole = a === b || (nextText !== undefined && ta === nextText) || ta === (await one(b));
    if (whole) {
      for (let n = a; n <= b; n++) if (ta) text.set(n, ta);
      return;
    }
    const mid = Math.floor((a + b) / 2);
    await fill(a, mid);
    await fill(mid + 1, b, nextText);
  };

  // Empty rows inherit the previous block.
  let prev = "";
  for (let n = 1; n <= versesCount; n++) {
    if (text.has(n)) prev = text.get(n)!;
    else if (emptyRows.has(n)) {
      if (!prev) prev = await one(n);
      if (prev) text.set(n, prev);
    }
  }
  // Ayahs with no row at all.
  for (let n = 1; n <= versesCount; n++) {
    if (text.has(n) || emptyRows.has(n)) continue;
    let b = n;
    while (b + 1 <= versesCount && !text.has(b + 1) && !emptyRows.has(b + 1)) b++;
    await fill(n, b, text.get(b + 1));
    n = b;
  }

  const ayahs: Record<string, AyahEntry> = {};
  for (let i = 1; i <= versesCount; ) {
    const t = text.get(i);
    if (!t) { i++; continue; }
    let j = i;
    while (j + 1 <= versesCount && text.get(j + 1) === t) j++;
    for (let k = i; k <= j; k++) ayahs[`${surah}:${k}`] = j > i ? { text: t, coversFrom: i, coversTo: j } : { text: t };
    i = j + 1;
  }
  return { resourceId, surah, ayahs };
}
