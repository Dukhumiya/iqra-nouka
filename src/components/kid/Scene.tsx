import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Effect = "clouds" | "stars" | "drops" | "steam" | "glow";
/** Calm motion laid over each game's cover picture; `at` is where the light sits, in percent. */
const SCENES: Record<string, { effects: Effect[]; at?: [number, number] }> = {
  wudu: { effects: ["drops"] },
  namaz: { effects: ["stars"] },
  food: { effects: ["steam"] },
  prophets: { effects: ["stars", "clouds"] },
  letters: { effects: ["glow", "clouds"], at: [77, 15] },
  surah: { effects: ["glow", "stars"], at: [50, 45] },
  adab: { effects: ["clouds"] },
  dua: { effects: ["clouds", "stars"] },
  qibla: { effects: ["stars"] },
  sadaqah: { effects: ["stars"] },
};

const STARS: [number, number, number][] = [
  [14, 16, 0],
  [86, 12, 1.1],
  [22, 62, 2.2],
  [82, 56, 0.6],
  [8, 40, 1.7],
];
const SPARK = "M0 -8C1 -2 2 -1 8 0C2 1 1 2 0 8C-1 2 -2 1 -8 0C-2 -1 -1 -2 0 -8Z";

export function Scene({
  game,
  className,
  children,
}: {
  game: string;
  className?: string;
  children: ReactNode;
}) {
  const scene = SCENES[game];
  const has = (effect: Effect) => scene?.effects.includes(effect) ?? false;
  const [gx, gy] = scene?.at ?? [50, 50];
  return (
    <div className={cn("kid-motion relative overflow-hidden", className)} data-testid="scene">
      {children}
      <svg
        viewBox="0 0 100 100"
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
      >
        {has("glow") && <circle cx={gx} cy={gy} r="20" className="scene-glow fill-dawn" />}
        {has("clouds") && (
          <>
            <g className="scene-cloud fill-card opacity-90">
              <ellipse cx="22" cy="12" rx="9" ry="3.6" />
              <ellipse cx="27" cy="9.5" rx="5.5" ry="3.6" />
            </g>
            <g className="scene-cloud fill-card opacity-80" style={{ animationDelay: "-10s" }}>
              <ellipse cx="60" cy="20" rx="7" ry="2.8" />
              <ellipse cx="56" cy="18" rx="4.5" ry="2.8" />
            </g>
          </>
        )}
        {has("stars") &&
          STARS.map(([x, y, delay]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(0.55)`}>
              <path
                d={SPARK}
                className="scene-star fill-dawn"
                style={{ animationDelay: `${delay}s` }}
              />
            </g>
          ))}
        {has("drops") &&
          [28, 44, 58, 70].map((x, i) => (
            <path
              key={x}
              d={`M${x} 58c2 3 3 4.5 3 6a3 3 0 0 1-6 0c0-1.500 1-3 3-6Z`}
              className="scene-drop fill-sky"
              style={{ animationDelay: `${i * 0.7}s` }}
            />
          ))}
        {has("steam") &&
          [66, 72, 78].map((x, i) => (
            <path
              key={x}
              d={`M${x} 24c-2-3 2-5 0-8s2-5 0-8`}
              className="scene-steam stroke-card"
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ animationDelay: `${i * 0.9}s` }}
            />
          ))}
      </svg>
    </div>
  );
}
