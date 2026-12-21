import { useEffect, useState, type RefObject } from "react";
import { prefersCalm } from "@/lib/settings";
import { BoatArt } from "./BoatArt";

/** When each part of the tide begins, in milliseconds; the CSS in styles.css uses the same lengths. */
export const TIDE = { boat: 1200, out: 4000, end: 5400 } as const;

type Step = "in" | "boat" | "out";

/** The tide comes once per page load: coming back to the home tab does not bring it again. */
let played = false;

/** For tests: a new page load. */
export function forgetTide(): void {
  played = false;
}

/** A wave top two footers wide that repeats every half, so drifting it by half its width never jumps. */
const CREST = "M0 7Q12.5 0 25 7T50 7T75 7T100 7T125 7T150 7T175 7T200 7";

function Water({ back = false }: { back?: boolean }) {
  return (
    <div className="tide-layer absolute inset-0">
      <div
        className={
          back
            ? "tide-back absolute inset-x-0 bottom-0 top-[46px]"
            : "tide-front absolute inset-x-0 bottom-0 top-[58px]"
        }
      >
        <svg
          viewBox="0 0 200 14"
          preserveAspectRatio="none"
          className="tide-roll absolute bottom-full left-0 -mb-px h-3.5 w-[200%]"
        >
          <path d={`${CREST}V14H0Z`} />
          {!back && (
            <path
              d={CREST}
              fill="none"
              className="stroke-card"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity=".7"
            />
          )}
        </svg>
      </div>
    </div>
  );
}

/**
 * Once, when the river mouth comes into view, the tide rolls in over it, the boat sails across and
 * the tide goes out again. It is only a picture: no sound, nothing to tap, and the footer under it
 * keeps its size and its links. Still devices and hidden tabs never see it.
 */
export function RiverTide({ mouth }: { mouth: RefObject<HTMLElement | null> }) {
  const [step, setStep] = useState<Step | null>(null);

  useEffect(() => {
    const footer = mouth.current;
    if (!footer || played || typeof IntersectionObserver === "undefined") return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const watch = new IntersectionObserver(
      (entries) => {
        const seen = entries.some(
          (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.6,
        );
        if (!seen || played || prefersCalm() || document.hidden) return;
        played = true;
        watch.disconnect();
        footer.setAttribute("data-tide", "");
        setStep("in");
        timers.push(
          setTimeout(() => setStep("boat"), TIDE.boat),
          setTimeout(() => {
            footer.removeAttribute("data-tide");
            setStep("out");
          }, TIDE.out),
          setTimeout(() => setStep(null), TIDE.end),
        );
      },
      { threshold: 0.6 },
    );
    watch.observe(footer);
    return () => {
      watch.disconnect();
      timers.forEach(clearTimeout);
      footer.removeAttribute("data-tide");
    };
  }, [mouth]);

  if (!step) return null;
  return (
    <div
      aria-hidden
      data-testid="river-tide"
      data-step={step}
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <Water back />
      <div className="tide-sail absolute inset-x-0 top-1.5">
        <div className="tide-bob relative w-16">
          <BoatArt />
          <svg viewBox="0 0 28 12" className="absolute bottom-0 right-full mr-0.5 w-7">
            {[14, 0].map((x, i) => (
              <path
                key={x}
                d={`M${x + 2} 2l10 4-10 4`}
                fill="none"
                className="tide-wake stroke-card"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ animationDelay: `${i * 0.45}s` }}
              />
            ))}
          </svg>
        </div>
      </div>
      <Water />
    </div>
  );
}
