import { useState } from "react";
import type { ExtraCard, LessonStep } from "@/games/types";
import { playNarration, stopNarration } from "@/lib/narration";
import { toBn } from "@/lib/bangla";
import { arabicClipId, isArabicOnly } from "@/lib/arabic-clips";
import { cn } from "@/lib/utils";
import { Button } from "@/components/kid/Button";
import { cardClass } from "@/components/kid/Card";
import { Chip } from "@/components/kid/Chip";
import { ArrowIcon } from "@/components/kid/Icons";
import { ListenButton } from "@/components/kid/ListenButton";
import { CitationCard } from "@/components/kid/CitationCard";
import { Visual } from "@/components/kid/Visual";
import { hasStrokes } from "@/components/kid/WriteGlyph";
import { ListenPicture } from "@/components/kid/ListenPicture";
import { PoseAnimation } from "@/components/kid/PoseAnimation";
import { Garden } from "@/components/kid/Garden";

export function Learn({
  steps,
  extras,
  garden = false,
  onDone,
}: {
  steps: LessonStep[];
  extras: ExtraCard[];
  garden?: boolean;
  onDone: () => void;
}) {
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
    <div className="flex flex-1 flex-col gap-4">
      <Chip tone="card" className="self-center">
        পাতা {toBn(index + 1)} / {toBn(total)}
      </Chip>

      {garden && <Garden bloomed={Math.min(index + 1, steps.length)} total={steps.length} />}

      {step && (
        <article className={cardClass("card", "flex flex-col items-center gap-3 text-center")}>
          {/* The picture says the step's line when tapped. */}
          {step.frames ? (
            <PoseAnimation
              key={step.id}
              frames={step.frames}
              alt={step.title}
              onTap={() => playNarration(step.audio)}
            />
          ) : !step.image && step.glyph && hasStrokes(step.glyph) ? (
            <Visual
              key={step.id}
              visual={step}
              alt={step.title}
              size="lg"
              onTap={() => playNarration(step.audio)}
            />
          ) : (
            <ListenPicture
              key={step.id}
              audio={step.audio}
              className="flex max-w-full justify-center rounded-[2.5rem]"
            >
              <Visual visual={step} alt={step.title} size="lg" />
            </ListenPicture>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Chip>ধাপ {toBn(index + 1)}</Chip>
            {step.kind && (
              <Chip
                tone={
                  step.kind === "ফরজ" ? "lotus" : step.kind === "ওয়াজিব" ? "dawn-light" : "sky"
                }
              >
                {step.kind}
              </Chip>
            )}
          </div>
          <h2 className="type-title text-[1.75rem] leading-snug">{step.title}</h2>
          <p className="type-body text-xl">{step.text}</p>
          {step.note && (
            <p className="rounded-button bg-sand px-4 py-2 type-body font-semibold text-soft-ink">
              {step.note}
            </p>
          )}
          <ListenButton audio={step.audio} label="শুনি" />
          {step.glyph && isArabicOnly(step.glyph) && (
            <ListenButton audio={arabicClipId(step.glyph)} label="আরবি শুনি" tone="river" />
          )}
          {step.citation && <CitationCard citation={step.citation} />}

        </article>
      )}

      {extra && (
        <article className={cardClass("card", "flex flex-col items-center gap-3 text-center")}>
          <ListenPicture
            audio={extra.audio}
            className="flex size-28 items-center justify-center rounded-full bg-dawn-light text-6xl"
          >
            <span aria-hidden>{extra.emoji}</span>
          </ListenPicture>
          <h2 className="type-title text-[1.75rem] leading-snug">{extra.title}</h2>
          <p className="type-body text-xl">{extra.text}</p>
          {extra.tips && (
            <ul className="flex w-full flex-col gap-2 text-left">
              {extra.tips.map((tip) => (
                <li
                  key={tip}
                  className="rounded-button bg-sky-light px-4 py-2 type-body font-semibold text-sky-deep"
                >
                  {extra.tipEmoji ?? "🌟"} {tip}
                </li>
              ))}
            </ul>
          )}
          <ListenButton audio={extra.audio} label="শুনি" />
          {extra.citation && <CitationCard citation={extra.citation} />}
        </article>
      )}

      <div className="mt-auto grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <Button
          variant="icon"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label="আগের পাতা"
          className="size-[72px]"
        >
          <ArrowIcon className="size-8 rotate-180" />
        </Button>
        <Button onClick={() => go(index + 1)}>
          {isLast ? "এবার খেলি" : "পরের"} <ArrowIcon className="size-7" />
        </Button>
      </div>
    </div>
  );
}
