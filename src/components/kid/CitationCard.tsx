import type { Citation } from "@/games/types";

/** Ayah/hadith: Arabic + Bangla transliteration + meaning + source, always together. */
export function CitationCard({ citation }: { citation: Citation }) {
  return (
    <figure className="w-full rounded-card border-2 border-river-light bg-sand p-5 text-left">
      <p lang="ar" dir="rtl" className="font-arabic text-[2rem] leading-[2.1] text-ink">
        {citation.arabic}
      </p>
      <p className="mt-3 type-body font-semibold text-river-deep">
        <span className="text-soft-ink">উচ্চারণ: </span>
        {citation.transliteration}
      </p>
      <p className="mt-2 type-body">
        <span className="text-soft-ink">অর্থ: </span>
        {citation.meaning}
      </p>
      <figcaption className="mt-3 type-small font-semibold text-soft-ink">
        সূত্র: {citation.source}
      </figcaption>
    </figure>
  );
}
