import { useRef, useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import type { PlayRound } from "@/games/types";
import { MAX_SORT_TRIES, QIBLA_STEP, facesTarget } from "@/lib/scoring";
import { playNarration } from "@/lib/narration";
import { correctFeedback, correctFeedbackAudio } from "@/lib/feedback";
import { Button } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { CheckIcon } from "@/components/kid/Icons";
import { ListenButton } from "@/components/kid/ListenButton";

type Qibla = Extract<PlayRound, { type: "qibla" }>;

const FLOOR = 260;
const RADIUS = 104;
const CUBE = 52;

/** Where a landmark stands on the round floor: degrees clockwise from the far edge. */
function rim(angle: number) {
  const rad = (angle * Math.PI) / 180;
  return { left: FLOOR / 2 + RADIUS * Math.sin(rad), top: FLOOR / 2 - RADIUS * Math.cos(rad) };
}

const BAND = "absolute bg-[oklch(0.8_0.14_85)]";
const FACE = "absolute bg-[oklch(0.24_0.01_260)]";
const faceBox = { left: -CUBE / 2, top: -CUBE / 2, width: CUBE, height: CUBE };

/** A small CSS cube standing on the floor: the Kaaba with its golden band. */
function Kaaba() {
  const half = CUBE / 2;
  return (
    <div className="absolute transform-3d" style={{ transform: `translateZ(${half}px)` }}>
      <div
        className={FACE}
        style={{
          ...faceBox,
          transform: `translateZ(${half}px)`,
          background: "oklch(0.3 0.01 260)",
        }}
      />
      <div
        className={FACE}
        style={{ ...faceBox, transform: `rotateX(-90deg) translateZ(${half}px)` }}
      >
        <span className={BAND} style={{ left: 0, right: 0, top: "18%", height: "12%" }} />
      </div>
      <div
        className={FACE}
        style={{ ...faceBox, transform: `rotateX(90deg) translateZ(${half}px)` }}
      >
        <span className={BAND} style={{ left: 0, right: 0, bottom: "18%", height: "12%" }} />
      </div>
      <div
        className={FACE}
        style={{
          ...faceBox,
          transform: `rotateY(90deg) translateZ(${half}px)`,
          background: "oklch(0.2 0.01 260)",
        }}
      >
        <span className={BAND} style={{ top: 0, bottom: 0, left: "18%", width: "12%" }} />
      </div>
      <div
        className={FACE}
        style={{
          ...faceBox,
          transform: `rotateY(-90deg) translateZ(${half}px)`,
          background: "oklch(0.2 0.01 260)",
        }}
      >
        <span className={BAND} style={{ top: 0, bottom: 0, right: "18%", width: "12%" }} />
      </div>
    </div>
  );
}

/** The setting sun, standing upright at the edge of the floor. */
function Sunset() {
  return (
    <div
      className="absolute"
      style={{
        left: -44,
        top: -44,
        width: 88,
        height: 44,
        transformOrigin: "50% 100%",
        transform: "rotateX(-90deg)",
      }}
    >
      <div
        className="h-[88px] w-[88px] rounded-full border-4 border-dawn bg-[oklch(0.76_0.17_55)]"
        style={{ clipPath: "inset(0 0 50% 0)" }}
      />
    </div>
  );
}

export function QiblaRound({
  round,
  isLast,
  onDone,
}: {
  round: Qibla;
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
  // The mat always starts facing away, so the child has to turn it.
  const [angle, setAngle] = useState(round.target + 180);
  const [status, setStatus] = useState<"turning" | "retry" | "correct" | "shown">("turning");
  const tries = useRef(0);
  const locked = status === "correct" || status === "shown";
  const spot = rim(round.target);

  // Each turn button says what it does on its first tap only, then stays quiet while turning.
  const told = useRef<{ [K in -1 | 1]?: true }>({});
  function turn(direction: -1 | 1) {
    if (locked) return;
    if (!told.current[direction]) {
      told.current[direction] = true;
      playNarration(direction === -1 ? "turn-left" : "turn-right");
    }
    setStatus("turning");
    setAngle((a) => a + direction * QIBLA_STEP);
  }

  function check() {
    if (facesTarget(angle, round.target)) {
      setStatus("correct");
      playNarration(correctFeedbackAudio("জায়নামাজ এখন কিবলার দিকে।", "play-right"));
      return;
    }
    tries.current += 1;
    if (tries.current >= MAX_SORT_TRIES) {
      setAngle(round.target);
      setStatus("shown");
      playNarration("play-shown");
      return;
    }
    setStatus("retry");
    playNarration("qibla-retry");
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col items-center gap-3 text-center">
        <h2 className="type-title leading-snug">{round.title}</h2>
        <p className="type-body">{round.hint}</p>
        <ListenButton audio={round.audio} label="শুনি" />
      </Card>

      <div
        data-testid="qibla-scene"
        data-angle={((angle % 360) + 360) % 360}
        role="img"
        aria-label={
          round.landmark === "kaaba"
            ? "একটি গোল মাঠ, তার এক পাশে কাবা ঘর, মাঝখানে জায়নামাজ"
            : "একটি গোল মাঠ, তার এক পাশে ডুবন্ত সূর্য, মাঝখানে জায়নামাজ"
        }
        className="flex h-64 items-center justify-center overflow-hidden rounded-card bg-sky-light perspective-[700px]"
      >
        <div
          className="relative rounded-full bg-paddy shadow-soft transform-3d"
          style={{ width: FLOOR, height: FLOOR, transform: "rotateX(58deg)" }}
        >
          <div className="absolute inset-5 rounded-full border-4 border-dashed border-card/70" />
          <div className="absolute transform-3d" style={{ left: spot.left, top: spot.top }}>
            {round.landmark === "kaaba" ? <Kaaba /> : <Sunset />}
          </div>
          <div
            className="absolute rounded-xl border-4 border-card bg-river transition-transform duration-500"
            style={{
              left: FLOOR / 2 - 32,
              top: FLOOR / 2 - 52,
              width: 64,
              height: 104,
              transform: `translateZ(2px) rotate(${angle}deg)`,
            }}
          >
            <div className="mx-auto mt-1 size-0 border-x-8 border-b-[14px] border-x-transparent border-b-dawn" />
            <div className="mx-auto mt-1 h-10 w-9 rounded-t-full bg-card/85" />
          </div>
        </div>
      </div>

      {!locked && (
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="ghost"
            className="min-h-[72px]"
            onClick={() => turn(-1)}
            aria-label="বাম দিকে ঘোরাও"
          >
            <RotateCcw className="size-9" strokeWidth={3} aria-hidden />
          </Button>
          <Button
            variant="ghost"
            className="min-h-[72px]"
            onClick={() => turn(1)}
            aria-label="ডান দিকে ঘোরাও"
          >
            <RotateCw className="size-9" strokeWidth={3} aria-hidden />
          </Button>
        </div>
      )}

      <div aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
        {status === "retry" && (
          <p className="rounded-card bg-dawn-light px-4 py-3 text-dawn-ink">
            প্রায় হয়ে গেছে! জায়নামাজ আরেকটু ঘোরাও।
          </p>
        )}
        {status === "correct" && (
          <p className="rounded-card bg-paddy-light px-4 py-3 text-paddy-deep">
            {correctFeedback("জায়নামাজ এখন কিবলার দিকে।").text}
          </p>
        )}
        {status === "shown" && (
          <p className="rounded-card bg-sky-light px-4 py-3 text-sky-deep">
            চলো একসাথে দেখি, কিবলা এই দিকে। তুমি খুব ভালো চেষ্টা করেছ!
          </p>
        )}
      </div>

      {locked ? (
        <Button onClick={() => onDone(status === "correct" && tries.current === 0)}>
          {isLast ? "কুইজে যাই" : "পরের খেলা"}
        </Button>
      ) : (
        <Button variant="secondary" onClick={check}>
          <CheckIcon className="size-7" /> মিলিয়ে দেখি
        </Button>
      )}
    </div>
  );
}
