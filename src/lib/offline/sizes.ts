// Approximate size on the phone, in MB (measured from the saved files).
export const TAFSIR_MB: Record<number, number> = { 14: 18, 15: 45, 16: 3, 90: 19, 91: 7, 93: 17, 94: 9, 157: 42, 159: 9, 160: 55, 168: 21, 169: 41, 817: 6, 818: 11 };
export const TRANSLATION_MB: Record<number, number> = { 19: 1, 20: 1, 22: 1, 54: 1.5, 57: 1, 84: 1, 85: 1, 95: 5, 97: 11, 149: 1, 151: 1.3, 156: 1.6, 158: 1.6, 203: 1.2, 234: 1.5, 819: 1.4, 831: 1.1 };
export const formatMb = (mb?: number) => (mb === undefined ? "" : mb < 2 ? "about 1–2 MB" : `about ${Math.round(mb)} MB`);
