/** The ornamented surah title, in the frame's green. Sized by the parent's font size. */
export default function SurahHeader({ surah }: { surah: number | string }) {
  return (
    <div className="relative flex w-full h-full items-center justify-center text-[#14532d]">
      <span
        className="block text-center leading-none"
        style={{ fontFamily: "QuranCommon", fontVariantLigatures: "common-ligatures", fontFeatureSettings: '"liga" on' }}
      >
        header
      </span>
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="leading-none text-[0.68em]" style={{ fontFamily: "surah-name-v2" }}>
          {`surah${String(Number(surah) || 0).padStart(3, "0")}`}
        </span>
      </span>
    </div>
  );
}

/** The surah name alone, for the title panel that the pages 1-2 frame already draws. */
export function OpeningTitle({ surah }: { surah: number | string }) {
  return (
    <span className="leading-none text-[#0f4d25]" style={{ fontFamily: "surah-name-v2" }}>
      {`surah${String(Number(surah) || 0).padStart(3, "0")}`}
    </span>
  );
}
