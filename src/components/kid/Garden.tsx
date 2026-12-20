import { toBn } from "@/lib/bangla";

const PETALS = [
  "fill-lotus",
  "fill-dawn",
  "fill-primary",
  "fill-lotus",
  "fill-dawn",
  "fill-primary",
  "fill-lotus",
];

/** The letter garden: the sun comes up, clouds drift, and one flower opens for each letter learnt. */
export function Garden({ bloomed, total }: { bloomed: number; total: number }) {
  const gap = total > 1 ? 240 / (total - 1) : 0;
  return (
    <svg
      viewBox="0 0 320 112"
      role="img"
      aria-label={`বাগানে ${toBn(bloomed)}টি ফুল ফুটেছে`}
      data-testid="garden"
      className="kid-motion w-full rounded-card bg-sky-light"
    >
      <g className="garden-sun">
        <circle cx="276" cy="30" r="24" className="fill-dawn opacity-30" />
        <circle cx="276" cy="30" r="15" className="fill-dawn" />
      </g>
      <g className="scene-cloud fill-card">
        <ellipse cx="70" cy="24" rx="22" ry="9" />
        <ellipse cx="86" cy="18" rx="14" ry="9" />
      </g>
      <g className="scene-cloud fill-card" style={{ animationDelay: "-9s" }}>
        <ellipse cx="180" cy="34" rx="18" ry="7" />
        <ellipse cx="168" cy="29" rx="11" ry="7" />
      </g>
      <rect x="0" y="96" width="320" height="16" className="fill-paddy" />
      {Array.from({ length: total }, (_, i) => {
        const x = 40 + i * gap;
        const open = i < bloomed;
        return (
          <g
            key={i}
            className="garden-sway"
            style={{ animationDelay: `${-i * 0.6}s` }}
            data-open={open}
          >
            <path
              d={`M${x} 98V${open ? 62 : 82}`}
              className="stroke-primary"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <ellipse
              cx={x - 6}
              cy="88"
              rx="6"
              ry="3"
              className="fill-primary"
              transform={`rotate(-25 ${x - 6} 88)`}
            />
            <ellipse
              cx={x + 6}
              cy="88"
              rx="6"
              ry="3"
              className="fill-primary"
              transform={`rotate(25 ${x + 6} 88)`}
            />
            {open ? (
              <g className={i === bloomed - 1 ? "garden-bloom" : undefined}>
                {[0, 72, 144, 216, 288].map((angle) => (
                  <circle
                    key={angle}
                    cx={x}
                    cy="51"
                    r="7"
                    className={PETALS[i % PETALS.length]}
                    transform={`rotate(${angle} ${x} 60)`}
                  />
                ))}
                <circle cx={x} cy="60" r="5" className="fill-card" />
              </g>
            ) : (
              <circle cx={x} cy="80" r="4" className="fill-primary" />
            )}
          </g>
        );
      })}
    </svg>
  );
}
