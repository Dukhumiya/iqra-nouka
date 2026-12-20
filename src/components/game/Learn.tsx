import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ExtraCard, LessonStep } from "@/games/types";
import { stopNarration } from "@/lib/narration";
import { toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { BigButton } from "@/components/kid/BigButton";
import { ListenButton } from "@/components/kid/ListenButton";
import { CitationCard } from "@/components/kid/CitationCard";
import { Visual } from "@/components/kid/Visual";
import { PoseAnimation } from "@/components/kid/PoseAnimation";
import { Garden } from "@/components/kid/Garden";

export function Learn({ steps, extras, garden = false, onDone }: { steps: LessonStep[]; extras: ExtraCard[]; garden?: boolean; onDone: () => void }) {
  const total = steps.length + extras.length;
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const extra = extras[index - steps.length];
  const isLast = index === total - 1;

  function go(next: number) {
    stopNarration();
    if (next >= total) {
      onDone();
      return;
    }
    setIndex(Math.max(0, next));
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center gap-1.5" role="img" aria-label={`${toBn(total)}টির মধ্যে ${toBn(index + 1)} নম্বর পাতা`}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn("h-2.5 rounded-full transition-all", i === index ? "w-7 bg-primary" : i < index ? "w-2.5 bg-primary/50" : "w-2.5 bg-border")} />
        ))}
      </div>

      {garden && <Garden bloomed={Math.min(index + 1, steps.length)} total={steps.length} />}

      {step && (
        <article className="flex flex-col items-center gap-3 rounded-[2rem] bg-card p-4 text-center shadow-soft">
          {step.frames ? <PoseAnimation key={step.id} frames={step.frames} alt={step.title} /> : <Visual key={step.id} visual={step} alt={step.title} size="lg" />}
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-base font-bold text-secondary-foreground">ধাপ {toBn(index + 1)}</span>
            {step.kind && (
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-base font-bold",
                  step.kind === "ফরজ" ? "bg-coral text-coral-foreground" : step.kind === "ওয়াজিব" ? "bg-sun text-sun-foreground" : "bg-sky text-sky-foreground",
                )}
              >
                {step.kind}
              </span>
            )}
          </div>
          <h2 className="text-3xl font-extrabold leading-tight">{step.title}</h2>
          <p className="text-xl">{step.text}</p>
          {step.note && <p className="rounded-2xl bg-muted px-4 py-2 text-base font-semibold text-muted-foreground">{step.note}</p>}
          <ListenButton audio={step.audio} />
          {step.citation && <CitationCard citation={step.citation} />}
          {step.recitation && <ListenButton audio={step.recitation} label="তিলাওয়াত শোনো" className="bg-primary text-primary-foreground shadow-[0_5px_0_0_var(--primary-deep)]" />}
        </article>
      )}

      {extra && (
        <article className="flex flex-col items-center gap-3 rounded-[2rem] bg-card p-4 text-center shadow-soft">
          <span className="text-6xl" aria-hidden>
            {extra.emoji}
          </span>
          <h2 className="text-3xl font-extrabold leading-tight">{extra.title}</h2>
          <p className="text-xl">{extra.text}</p>
          {extra.tips && (
            <ul className="flex w-full flex-col gap-2 text-left">
              {extra.tips.map((tip) => (
                <li key={tip} className="rounded-2xl bg-sky px-4 py-2 text-lg font-semibold text-sky-foreground">
                  {extra.tipEmoji ?? "🌟"} {tip}
                </li>
              ))}
            </ul>
          )}
          <ListenButton audio={extra.audio} />
          {extra.citation && <CitationCard citation={extra.citation} />}
        </article>
      )}

      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <BigButton tone="soft" onClick={() => go(index - 1)} disabled={index === 0} aria-label="আগের পাতা" className="w-20 px-0">
          <ArrowLeft className="size-7" aria-hidden />
        </BigButton>
        <BigButton onClick={() => go(index + 1)}>
          {isLast ? "এবার খেলি" : "পরের ধাপ"} <ArrowRight className="size-7" aria-hidden />
        </BigButton>
      </div>
    </div>
  );
}
