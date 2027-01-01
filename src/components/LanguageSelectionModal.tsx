"use client";

import { useState, useEffect } from "react";
import { useAudioContext } from "@/context/AudioContext";

const LANGUAGES = [
  { id: "en", name: "English", detail: "Menus and translation in English" },
  { id: "ur", name: "اردو", detail: "Menus and translation in Urdu" },
] as const;

/** First launch only: a full screen to choose the app's language. */
export default function LanguageSelectionModal() {
  const { setLanguage } = useAudioContext();
  const [showModal, setShowModal] = useState(false);
  const [choice, setChoice] = useState<"en" | "ur">("en");

  useEffect(() => {
    // Only show if no language is set in local storage
    const hasLanguage = localStorage.getItem('language') || localStorage.getItem('app_language');
    if (!hasLanguage) {
      setTimeout(() => setShowModal(true), 0);
    }
  }, []);

  if (!showModal) return null;

  const handleContinue = () => {
    setLanguage(choice);
    setShowModal(false);
    window.dispatchEvent(new Event('languageSelected'));
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col overflow-y-auto bg-[#fbfaf6] px-6"
      style={{
        paddingTop: "var(--safe-area-inset-top, env(safe-area-inset-top))",
        paddingBottom: "calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom)) + 2rem)",
      }}
    >
      <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
        <img src="/app-icon.png" alt="" className="w-32 h-32 mix-blend-multiply" />
        <h2 className="mt-5 text-2xl font-extrabold !font-sans text-gray-900">Choose your language</h2>
        <p className="font-urdu text-lg leading-[2] text-gray-600" dir="rtl">اپنی زبان منتخب کریں</p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-sm mx-auto" role="radiogroup">
        {LANGUAGES.map((lang) => {
          const selected = choice === lang.id;
          return (
            <button
              key={lang.id}
              role="radio"
              aria-checked={selected}
              onClick={() => setChoice(lang.id)}
              className={`flex items-center gap-3.5 min-h-19 px-4.5 rounded-[18px] border-2 text-left ${selected ? "border-primary bg-[#eaf4f2]" : "border-gray-200 bg-white"}`}
            >
              <span className="flex-1">
                <span className={`block text-gray-900 ${lang.id === "ur" ? "font-urdu text-[19px] leading-[1.8]" : "text-lg font-bold"}`}>{lang.name}</span>
                <span className="block text-[13px] text-gray-500">{lang.detail}</span>
              </span>
              <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selected ? "border-primary" : "border-gray-300"}`}>
                {selected && <span className="w-3 h-3 rounded-full bg-primary" />}
              </span>
            </button>
          );
        })}
        <button onClick={handleContinue} className="mt-2 h-13 rounded-2xl bg-primary text-white font-bold active:scale-[0.98] transition-transform">
          Continue
        </button>
        <p className="text-center text-[13px] text-gray-400">You can change this later in Settings</p>
      </div>
    </div>
  );
}
