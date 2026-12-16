"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

/** Public contact address, shown on the Privacy and Support pages. Set before release. */
export const CONTACT_EMAIL = "info@tezztechgroup.com";

export function Contact() {
  return CONTACT_EMAIL
    ? <a className="text-primary underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    : <strong>[contact email to be added]</strong>;
}

/** Shared shell for the pages linked from the footer. */
export default function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-surface">
      <header
        className="sticky top-0 z-10 flex items-center gap-3 px-6 pb-4 bg-white border-b border-divider"
        style={{ paddingTop: "calc(var(--safe-area-inset-top, 0px) + 1rem)" }}
      >
        <button onClick={() => router.back()} className="p-2 -ml-2 rounded-full text-primary active:bg-gray-100" aria-label="Go back">
          <ChevronLeft size={24} strokeWidth={2.5} />
        </button>
        <h1 className="text-xl font-bold font-serif text-primary">{title}</h1>
      </header>
      <main className="mx-auto max-w-md px-5 py-5 text-base leading-[1.7] text-gray-700 [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:font-bold [&_h2]:text-gray-900 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </main>
    </div>
  );
}
