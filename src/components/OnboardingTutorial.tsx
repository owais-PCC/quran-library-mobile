"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAudioContext } from "@/context/AudioContext";
import { useBackClose } from "@/lib/useBackClose";

const TEXT = {
  en: {
    welcome: "Welcome to Quran Library",
    intro: "See how to read, listen and understand in half a minute.",
    show: "Show me how",
    skip: "Skip",
    next: "Next",
    done: "Start reading",
    steps: [
      { title: "Tap any word", text: "See its meaning and hear how it is said." },
      { title: "Tap an ayah number", text: "Listen to that ayah, or read its translation and tafsir." },
      { title: "Your audio player", text: "Change the reciter or translation, and repeat ayahs to memorise." },
      { title: "Find anything", text: "Surahs, Juz, settings and downloads are here. Swipe the page to turn it." },
    ],
  },
  ur: {
    welcome: "قرآن لائبریری میں خوش آمدید",
    intro: "پڑھنے، سننے اور سمجھنے کا طریقہ آدھے منٹ میں دیکھیں۔",
    show: "طریقہ دکھائیں",
    skip: "چھوڑ دیں",
    next: "آگے",
    done: "شروع کریں",
    steps: [
      { title: "کسی بھی لفظ کو چھوئیں", text: "اس کا مطلب دیکھیں اور تلفظ سنیں۔" },
      { title: "آیت کے نمبر کو چھوئیں", text: "وہ آیت سنیں، یا اس کا ترجمہ اور تفسیر پڑھیں۔" },
      { title: "آڈیو پلیئر", text: "قاری یا ترجمہ بدلیں، اور حفظ کے لیے آیات دہرائیں۔" },
      { title: "سب کچھ یہاں ہے", text: "سورتیں، پارے، ترتیبات اور ڈاؤن لوڈ یہاں ہیں۔ صفحہ پلٹنے کے لیے سوائپ کریں۔" },
    ],
  },
};

const onScreen = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1;
};
const visible = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(onScreen);

// The element each step points at.
const TARGETS: (() => HTMLElement | undefined)[] = [
  () => {
    const words = visible('[data-word="word"]').filter((el) => el.offsetWidth > 40);
    return words[Math.floor(words.length / 4)];
  },
  () => visible("[data-ayah-menu]")[0],
  () => visible("[data-tour-player]")[0],
  () => visible('[aria-label="Open side menu"]')[0],
];

// The ayah number whose menu and audio player the tour shows.
const sampleAyah = () => {
  const ends = visible('[data-word="end"]');
  return ends[Math.floor(ends.length / 2)];
};

/** First launch: a short guided tour over a real page, pointing at the real controls. */
export default function OnboardingTutorial() {
  const { language, playAyah, stopAudio } = useAudioContext();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(-1); // -1 is the welcome card
  const [box, setBox] = useState<DOMRect | null>(null);

  useEffect(() => {
    const checkAndShow = () => {
      // Only show once a language is chosen, and only if never seen
      const hasLanguage = localStorage.getItem('language') || localStorage.getItem('app_language');
      if (hasLanguage && !localStorage.getItem('has_seen_onboarding')) {
        setTimeout(() => setOpen(true), 0);
      }
    };
    window.addEventListener('languageSelected', checkAndShow);
    checkAndShow();
    return () => window.removeEventListener('languageSelected', checkAndShow);
  }, []);

  const closeAyahMenu = () => (document.querySelector("[data-ayah-menu]")?.parentElement?.previousElementSibling as HTMLElement | null)?.click();

  const finish = useCallback(() => {
    localStorage.setItem('has_seen_onboarding', 'true');
    closeAyahMenu();
    stopAudio();
    setOpen(false);
    if (step >= 0) window.dispatchEvent(new CustomEvent('navigate-to-page', { detail: { page: 1 } }));
  }, [step, stopAudio]);

  useBackClose(open, finish);

  // The page may still be loading or animating, so keep following the target.
  useEffect(() => {
    if (!open || step < 0) return;
    const follow = () => {
      // Open the ayah menu for its step, once the page is there
      if (step === 1 && !document.querySelector("[data-ayah-menu]")) sampleAyah()?.click();
      setBox(TARGETS[step]()?.getBoundingClientRect() ?? null);
    };
    const timer = window.setInterval(follow, 200);
    return () => window.clearInterval(timer);
  }, [open, step]);

  if (!open) return null;

  const t = TEXT[language === 'ur' ? 'ur' : 'en'];
  const isUrdu = language === 'ur';

  const goTo = (next: number) => {
    setBox(null);
    if (next === 2) {
      // Show the player for the same ayah, without starting the recitation
      const [surah, ayah] = (sampleAyah()?.dataset.ayah ?? "2:1").split(":").map(Number);
      closeAyahMenu();
      playAyah(surah, ayah, false);
    }
    if (next === 3) stopAudio();
    setStep(next);
  };

  const start = () => {
    // The tour points at a full page, so open one first
    if (pathname.startsWith("/read")) window.dispatchEvent(new CustomEvent('navigate-to-page', { detail: { page: 5 } }));
    else router.push("/read?p=5");
    setStep(0);
  };

  const primary = `bg-primary text-white rounded-xl ${isUrdu ? "font-urdu text-[15px] leading-[2]" : "font-bold text-sm"}`;

  if (step < 0) {
    return (
      <div className="fixed inset-0 z-[10500] flex items-end bg-[#061412]/60">
        <div
          className="w-full bg-white rounded-t-[28px] px-6 pt-7 text-center"
          style={{ paddingBottom: "calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom)) + 1.5rem)" }}
          dir={isUrdu ? "rtl" : "ltr"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src="/app-icon.png" alt="" className="w-20 h-20 mx-auto mix-blend-multiply" />
          <h2 className={`mt-2 text-gray-900 ${isUrdu ? "font-urdu text-[22px] leading-[2]" : "!font-sans text-[22px] font-extrabold"}`}>{t.welcome}</h2>
          <p className={`mt-2 mb-5 text-gray-600 ${isUrdu ? "font-urdu text-base leading-[2]" : "text-[15px] leading-normal max-w-72 mx-auto"}`}>{t.intro}</p>
          <button onClick={start} className={`w-full h-13 ${primary} !rounded-2xl !text-base`}>{t.show}</button>
          <button onClick={finish} className={`w-full mt-1 py-3 text-gray-500 ${isUrdu ? "font-urdu text-[15px] leading-[2]" : "text-[15px] font-semibold"}`}>{t.skip}</button>
        </div>
      </div>
    );
  }

  const last = step === t.steps.length - 1;
  const below = box ? box.top + box.height / 2 < window.innerHeight / 2 : true;

  return (
    <div className="fixed inset-0 z-[10500]">
      {box ? (
        <div
          className="absolute rounded-[14px] border-[3px] border-[#e9c46a]"
          style={{ left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12, boxShadow: "0 0 0 200vmax rgba(6,20,18,0.68)" }}
        />
      ) : (
        <div className="absolute inset-0 bg-[#061412]/68" />
      )}
      <div
        className="absolute left-5 right-5 max-w-sm mx-auto bg-white rounded-[20px] px-5 py-4.5 shadow-2xl"
        style={box ? (below ? { top: box.bottom + 22 } : { bottom: window.innerHeight - box.top + 22 }) : { top: "40%" }}
        dir={isUrdu ? "rtl" : "ltr"}
      >
        <h2 className={`text-gray-900 ${isUrdu ? "font-urdu text-[19px] leading-[2]" : "!font-sans text-lg font-extrabold"}`}>{t.steps[step].title}</h2>
        <p className={`text-gray-600 ${isUrdu ? "font-urdu text-base leading-[2]" : "mt-1.5 text-[15px] leading-normal"}`}>{t.steps[step].text}</p>
        <div className="flex items-center justify-between mt-3.5">
          <div className="flex gap-1.5">
            {t.steps.map((s, i) => (
              <span key={s.title} className={`h-[7px] rounded-full ${i === step ? "w-[18px] bg-primary" : "w-[7px] bg-gray-300"}`} />
            ))}
          </div>
          <div className="flex items-center gap-4">
            {!last && (
              <button onClick={finish} className={`text-gray-400 ${isUrdu ? "font-urdu text-sm leading-[2]" : "text-sm font-semibold"}`}>{t.skip}</button>
            )}
            <button onClick={last ? finish : () => goTo(step + 1)} className={`px-5 py-2.5 ${primary}`}>{last ? t.done : t.next}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
