"use client";

import { useEffect, useState } from "react";
import { Check, Download, Loader2, X } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { hapticSelection } from "@/lib/haptics";
import { enqueueTafsirDownload, enqueueTranslationDownload, subscribeActiveDownloads } from "@/lib/offline/downloadManager";
import { allowDownload } from "@/lib/offline/dataPolicy";
import { BUNDLED_TAFSIR_IDS, BUNDLED_TRANSLATION_IDS } from "@/lib/offline/bundled";
import { isTafsirFullyDownloaded, isTranslationDownloaded } from "@/lib/offline/manifest";
import { TAFSIR_MB, TRANSLATION_MB, formatMb } from "@/lib/offline/sizes";

export interface SourceItem {
  id: number;
  name: string;
  author: string;
  lang: string;
}

const LANG_LABELS: Record<string, string> = { english: "English", urdu: "اردو", arabic: "العربية" };

/** Bottom sheet for choosing the translation or tafsir shown on the ayah screen. */
export default function SourceSheet({ kind, title, items, selected, onSelect, onClose }: {
  kind: "translation" | "tafsir";
  title: string;
  items: SourceItem[];
  selected: number;
  onSelect: (id: number) => void;
  onClose: () => void;
}) {
  const languages = Object.keys(LANG_LABELS).filter((l) => items.some((i) => i.lang === l));
  const [language, setLanguage] = useState(items.find((i) => i.id === selected)?.lang ?? languages[0]);
  const [busy, setBusy] = useState<number[]>([]);
  const [, setTick] = useState(0);
  useEffect(() => subscribeActiveDownloads(() => setTick((t) => t + 1)), []);

  const native = Capacitor.isNativePlatform();
  const isOnPhone = (id: number) =>
    kind === "tafsir"
      ? BUNDLED_TAFSIR_IDS.includes(id) || isTafsirFullyDownloaded(id)
      : BUNDLED_TRANSLATION_IDS.includes(id) || isTranslationDownloaded(id);
  const sizeMb = (id: number) => (kind === "tafsir" ? TAFSIR_MB : TRANSLATION_MB)[id];

  const download = async (id: number) => {
    if (!(await allowDownload((sizeMb(id) ?? 0) * 1_000_000))) return;
    setBusy((b) => [...b, id]);
    const result = await (kind === "tafsir" ? enqueueTafsirDownload(id) : enqueueTranslationDownload(id)).promise;
    setBusy((b) => b.filter((x) => x !== id));
    if (result.failed > 0) alert("Download failed. Check your internet connection and try again.");
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end" dir="ltr">
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />
      <div className="relative max-h-[85%] flex flex-col rounded-t-3xl bg-[#f6f9f8] text-left">
        <div className="flex items-center gap-2 pl-5 pr-2 pt-3">
          <h3 className="flex-1 text-xl font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="w-11 h-11 flex items-center justify-center text-gray-600">
            <X size={22} />
          </button>
        </div>
        <div className="flex gap-2 px-4 py-3">
          {languages.map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              aria-pressed={l === language}
              className={`min-h-11 px-5 rounded-full border text-sm font-semibold ${l === language ? "bg-primary border-primary text-white" : "bg-white border-[#cbd8d5] text-gray-700"}`}
            >
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>
        <div className="overflow-y-auto px-4 pb-6 flex flex-col gap-2">
          {items.filter((i) => i.lang === language).map((item) => {
            const isSelected = item.id === selected;
            const onPhone = native && isOnPhone(item.id);
            const downloading = busy.includes(item.id);
            const size = sizeMb(item.id);
            const status = !native ? "" : downloading ? "Downloading…" : onPhone ? "On this phone" : formatMb(size);
            return (
              <div
                key={item.id}
                className={`shrink-0 flex items-center rounded-xl border ${isSelected ? "bg-[#dcefec] border-[#b9dcd6]" : "bg-white border-[#dbe5e3]"}`}
              >
                <button
                  onClick={() => { hapticSelection(); onSelect(item.id); }}
                  aria-pressed={isSelected}
                  className="flex-1 min-w-0 min-h-16 px-4 py-2 text-left"
                >
                  <span className="block text-[15px] font-semibold text-gray-900">{item.name}</span>
                  <span className="block text-[13px] text-gray-600">{[item.author, status].filter(Boolean).join(" · ")}</span>
                </button>
                {isSelected && <Check size={20} className="text-primary mr-3 shrink-0" />}
                {native && !onPhone && (
                  <button
                    onClick={() => download(item.id)}
                    disabled={downloading}
                    aria-label={`Download ${item.name}`}
                    className="w-12 h-12 mr-1 flex items-center justify-center text-primary shrink-0"
                  >
                    {downloading ? <Loader2 size={18} className="animate-spin" /> : <Download size={20} />}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
