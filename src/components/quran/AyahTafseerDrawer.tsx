"use client";

import { ChevronLeft, ChevronDown, Loader2 } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";
import { TAFSIRS, DEFAULT_TAFSIR_ID } from "@/lib/tafsirs";
import { resolveTafsirText } from "@/lib/offline/resolve/tafsir";
import { resolveTranslationText } from "@/lib/offline/resolve/translation";
import { useAudioActions, useAudioState, TRANSLATIONS, RTL_TRANSLATION_IDS } from "@/context/AudioContext";
import { useBackClose } from "@/lib/useBackClose";
import SourceSheet from "./SourceSheet";
import chaptersTiny from "../../../public/data/chapters-tiny.json";

interface AyahTafseerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  surahId: number;
  surahName: string;
  ayahNumber: number;
  /** The ayah's glyphs, grouped by the page font that draws them. */
  arabic?: { page: number; words: string[] }[];
  language: "en" | "ur";
  tafsirId: number;
}

export default function AyahTafseerDrawer({
  isOpen,
  onClose,
  surahId,
  surahName,
  ayahNumber,
  arabic = [],
  language,
  tafsirId,
}: AyahTafseerDrawerProps) {
  const { translationId: savedTranslationId } = useAudioState();
  const { setTranslationId } = useAudioActions();
  // "Off" only applies to the player; this screen always shows a translation.
  const translationId = savedTranslationId || (language === "ur" ? 158 : 20);
  const [translation, setTranslation] = useState<string | null>(null);
  const [picker, setPicker] = useState<"translation" | "tafsir" | null>(null);
  const [retry, setRetry] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [selectedTafseerId, setSelectedTafseerId] = useState(DEFAULT_TAFSIR_ID);
  const [tafsirText, setTafsirText] = useState<string | null>(null);
  const [coverageRange, setCoverageRange] = useState<{ from: number; to: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle Initial Defaults — prefer the user's persisted tafsir preference
  // (set via Settings or a prior manual pick in this drawer) over a hardcoded
  // guess based on the reading-language toggle. Only fall back to the
  // language-based guess when the user has never actually chosen one (i.e.
  // the persisted value is still sitting at its initial default).
  useEffect(() => {
    if (isOpen && !selectedLanguage) {
      if (tafsirId && tafsirId !== DEFAULT_TAFSIR_ID) {
        const persisted = TAFSIRS.find(t => t.id === tafsirId);
        if (persisted) {
          setSelectedLanguage(persisted.language);
          setSelectedTafseerId(persisted.id);
          return;
        }
      }
      if (language === "ur") {
        setSelectedLanguage("urdu");
        setSelectedTafseerId(159); // Bayan ul Quran
      } else {
        setSelectedLanguage("english");
        setSelectedTafseerId(DEFAULT_TAFSIR_ID);
      }
    }
  }, [isOpen, language, selectedLanguage, tafsirId]);

  useBackClose(isOpen, onClose);
  useBackClose(isOpen && picker !== null, () => setPicker(null));

  useEffect(() => {
    if (!isOpen) setPicker(null);
    else scrollRef.current?.scrollTo(0, 0);
  }, [isOpen, surahId, ayahNumber]);

  useEffect(() => {
    if (!isOpen || !surahId || !ayahNumber) return;
    let stale = false;
    setTranslation(null);
    (async () => {
      try {
        let text = (await resolveTranslationText(translationId, surahId, ayahNumber))?.text;
        if (!text) {
          const res = await fetch(
            `https://api.quran.com/api/v4/quran/translations/${translationId}?verse_key=${surahId}:${ayahNumber}`,
            { signal: AbortSignal.timeout(8000) }
          );
          const data = await res.json();
          text = data.translations?.[0]?.text?.replace(/<sup[^>]*>.*?<\/sup>/g, "").replace(/<[^>]*>/g, "");
        }
        if (!stale) setTranslation(text || "Translation not found for this ayah.");
      } catch {
        if (!stale) setTranslation("Could not load the translation. Check your connection.");
      }
    })();
    return () => { stale = true; };
  }, [isOpen, surahId, ayahNumber, translationId, retry]);

  // Fetch Tafsir text
  useEffect(() => {
    if (!isOpen || !surahId || !ayahNumber || !selectedTafseerId) return;

    const fetchTafsir = async () => {
      setIsLoading(true);
      setError(null);
      setTafsirText(null);
      setCoverageRange(null);

      const ayahKey = `${surahId}:${ayahNumber}`;
      try {
        // Prefer the pre-bundled, offline-capable copy shipped with the app;
        // fall back to a live fetch for any tafsir not in the bundled set.
        const bundled = await resolveTafsirText(selectedTafseerId, surahId, ayahNumber);
        if (bundled) {
          setTafsirText(bundled.text);
          if (bundled.coversFrom && bundled.coversTo) {
            setCoverageRange({ from: bundled.coversFrom, to: bundled.coversTo });
          }
          return;
        }

        // Without a timeout, a fetch on a genuinely offline device can hang
        // far longer than feels reasonable instead of failing fast with a
        // clear "check your connection" message.
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        let response: Response;
        try {
          response = await fetch(`https://api.quran.com/api/v4/tafsirs/${selectedTafseerId}/by_ayah/${ayahKey}`, {
            headers: { Accept: 'application/json' },
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeoutId);
        }
        const data = await response.json();

        if (data.error) {
          setError(data.error);
          return;
        }

        if (data.tafsir && data.tafsir.text) {
          setTafsirText(data.tafsir.text);
        } else {
          setError("Commentary not found for this ayah.");
        }
      } catch (_err) {
        setError("Network error. Please check your connection.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTafsir();
  }, [isOpen, surahId, ayahNumber, selectedTafseerId, retry]);

  const currentTafsirInfo = TAFSIRS.find(t => t.id === selectedTafseerId);
  const isArabicTafsir = currentTafsirInfo?.language === "arabic";
  const isUrduTafsir = currentTafsirInfo?.language === "urdu";
  const isRTL = isArabicTafsir || isUrduTafsir;

  const siteIsUrdu = language === "ur";
  const translationInfo = TRANSLATIONS.find((t) => t.id === translationId);
  const translationIsRTL = RTL_TRANSLATION_IDS.includes(translationId);

  const versesCount = chaptersTiny.find((c) => c.id === surahId)?.verses_count;

  // One card per source, with its own colour so translation and tafsir are easy to tell apart.
  const cardHeader = (label: string, name: string | undefined, tone: string, open: () => void) => (
    <div className={`flex items-center justify-between gap-3 py-2 pl-4 pr-2.5 ${tone}`} dir={siteIsUrdu ? "rtl" : "ltr"}>
      <h3 className={siteIsUrdu ? "font-urdu text-lg leading-[2]" : "text-[13px] font-bold uppercase tracking-wider"}>{label}</h3>
      <button
        onClick={open}
        className="flex items-center gap-1.5 min-h-11 min-w-0 px-4 rounded-full border border-current/20 bg-white text-[13px] font-semibold"
        dir="ltr"
      >
        <span className="truncate max-w-44">{name}</span>
        <ChevronDown size={16} className="shrink-0" />
      </button>
    </div>
  );

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-[1000] bg-black/40 transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      {/* Side Drawer Unit */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-[1010] w-full max-w-none bg-[#eef3f2] shadow-2xl flex flex-col will-change-transform transition-transform duration-300 ease-out ${isOpen ? "translate-x-0" : "translate-x-full"} ${siteIsUrdu ? "font-sans text-right" : ""}`}
      >
        {/* Nav Header */}
        <div
          className="flex items-center gap-2 px-3 bg-white"
          style={{ paddingTop: "calc(var(--safe-area-inset-top, 0px) + 0.5rem)", paddingBottom: "0.5rem" }}
          dir={siteIsUrdu ? "rtl" : "ltr"}
        >
          <button onClick={onClose} className="w-11 h-11 flex items-center justify-center rounded-full text-primary active:bg-gray-100 shrink-0" aria-label="Go back">
            <ChevronLeft size={24} strokeWidth={2.5} className={siteIsUrdu ? "-scale-x-100" : ""} />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-primary leading-tight">{surahName}</h2>
            <p className="text-[13px] text-gray-500">
              {siteIsUrdu ? `آیت ${ayahNumber}` : `Ayah ${ayahNumber}${versesCount ? ` of ${versesCount}` : ""}`}
            </p>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-3.5 book-scrollbar flex flex-col gap-3.5"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="shrink-0 rounded-3xl bg-primary text-white px-4 py-4 text-center text-[22px] leading-[2.1]" dir="rtl">
            {arabic.map((part) => (
              <span key={part.page} style={{ fontFamily: `p${part.page}` }}>
                {part.words.join(" ")}{" "}
              </span>
            ))}
          </div>

          <section className="shrink-0 rounded-3xl bg-white shadow-sm overflow-hidden">
            {cardHeader(siteIsUrdu ? "ترجمہ" : "Translation", translationInfo?.name, "bg-[#dcefec] text-primary", () => setPicker("translation"))}
            <p
              className={`px-4 py-4 text-gray-800 ${translationIsRTL ? "font-urdu text-[19px] leading-[2.2] text-right" : "text-lg leading-[1.7] text-left"}`}
              dir={translationIsRTL ? "rtl" : "ltr"}
            >
              {translation ?? <Loader2 className="w-5 h-5 text-primary animate-spin" />}
            </p>
          </section>

          <section className="grow shrink-0 rounded-3xl bg-[#fffdf4] border-[1.5px] border-[#d4af37] shadow-sm overflow-hidden">
            {cardHeader(siteIsUrdu ? "تفسیر" : "Tafsir", currentTafsirInfo?.name, "bg-linear-to-br from-[#f3dc8b] to-[#d4af37] text-[#3d2c00]", () => setPicker("tafsir"))}
            <div className="px-4 py-4">
              {/* Dynamic Content Core */}
              <div
                className={`min-h-[160px] tafsir-content pb-6
                  ${isArabicTafsir ? "font-arabic-pure text-2xl leading-[1.8] text-right" : ""}
                  ${isUrduTafsir ? "font-urdu text-lg leading-[2.25] text-right" : ""}
                  ${!isRTL ? "text-left text-gray-700 leading-[1.7] text-base font-sans" : ""}
                `}
                dir={isRTL ? "rtl" : "ltr"}
              >
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-24 gap-5">
                    <div className="relative">
                      <Loader2 className="w-10 h-10 text-primary animate-spin" />
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl scale-150 animate-pulse" />
                    </div>
                    <p className="text-xs text-primary font-bold uppercase tracking-widest animate-pulse">Fetching your tafseer...</p>
                  </div>
                ) : error ? (
                  <div className="bg-red-50/50 p-8 rounded-3xl border border-red-100/50 flex flex-col items-center text-center gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-2xl">⚠️</div>
                    <p className="text-sm text-red-900 font-medium leading-relaxed">{error}</p>
                    <button
                      onClick={() => setRetry((n) => n + 1)}
                      className="mt-2 px-6 py-2 bg-red-600 text-white text-xs font-black uppercase rounded-full shadow-lg shadow-red-200 hover:bg-red-700 transition-all"
                    >
                      {siteIsUrdu ? "دوبارہ کوشش کریں" : "Retry Connection"}
                    </button>
                  </div>
                ) : tafsirText ? (
                  <>
                    {coverageRange && (
                      <p className={`text-xs font-bold text-primary/60 uppercase tracking-wider mb-4 ${isRTL ? "text-right" : "text-left"}`}>
                        {siteIsUrdu
                          ? `یہ تفسیر آیات ${coverageRange.from}-${coverageRange.to} پر محیط ہے`
                          : `This commentary covers verses ${coverageRange.from}–${coverageRange.to}`}
                      </p>
                    )}
                    <div
                      dangerouslySetInnerHTML={{ __html: tafsirText }}
                      className="space-y-6"
                    />
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-muted/40">
                    <div className="text-4xl mb-4">📖</div>
                    <p className="text-sm font-medium italic">
                      {siteIsUrdu ? "کوئی تبصرہ نہیں ملا" : "No record available for this selection."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {isOpen && picker === "translation" && (
          <SourceSheet
            kind="translation"
            title="Choose translation"
            selected={translationId}
            onSelect={(id) => { setTranslationId(id); setPicker(null); }}
            onClose={() => setPicker(null)}
            // 831 is Roman Urdu: Urdu, but written left-to-right.
            items={TRANSLATIONS.map((t) => ({ id: t.id, name: t.name, author: t.author, lang: RTL_TRANSLATION_IDS.includes(t.id) || t.id === 831 ? "urdu" : "english" }))}
          />
        )}
        {isOpen && picker === "tafsir" && (
          <SourceSheet
            kind="tafsir"
            title="Choose tafsir"
            selected={selectedTafseerId}
            onSelect={(id) => { setSelectedLanguage(TAFSIRS.find((t) => t.id === id)?.language ?? "english"); setSelectedTafseerId(id); setPicker(null); }}
            onClose={() => setPicker(null)}
            items={TAFSIRS.map((t) => ({ id: t.id, name: t.name, author: t.author, lang: t.language }))}
          />
        )}
      </div>
    </>
  );
}
