import type { Citation } from "@/games/types";

/** Ayah/hadith: Arabic + Bangla transliteration + meaning + source, always together. */
export function CitationCard({ citation }: { citation: Citation }) {
  return (
    <figure className="rounded-3xl border-2 border-border bg-card p-4 text-left">
      <p lang="ar" dir="rtl" className="font-arabic text-2xl leading-loose text-foreground">
        {citation.arabic}
      </p>
      <p className="mt-3 text-base font-semibold text-primary-deep">
        <span className="text-muted-foreground">উচ্চারণ: </span>
        {citation.transliteration}
      </p>
      <p className="mt-2 text-base">
        <span className="text-muted-foreground">অর্থ: </span>
        {citation.meaning}
      </p>
      <figcaption className="mt-2 text-sm font-semibold text-muted-foreground">সূত্র: {citation.source}</figcaption>
    </figure>
  );
}
