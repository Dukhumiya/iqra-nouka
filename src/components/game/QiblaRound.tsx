import { useRef, useState } from "react";
import { Check, RotateCcw, RotateCw } from "lucide-react";
import type { PlayRound } from "@/games/types";
import { MAX_SORT_TRIES, QIBLA_STEP, facesTarget } from "@/lib/scoring";
import { playNarration } from "@/lib/narration";
import { correctFeedback, correctFeedbackAudio } from "@/lib/feedback";
import { BigButton } from "@/components/kid/BigButton";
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
      <div className={FACE} style={{ ...faceBox, transform: `translateZ(${half}px)`, background: "oklch(0.3 0.01 260)" }} />
      <div className={FACE} style={{ ...faceBox, transform: `rotateX(-90deg) translateZ(${half}px)` }}>
        <span className={BAND} style={{ left: 0, right: 0, top: "18%", height: "12%" }} />
      </div>
      <div className={FACE} style={{ ...faceBox, transform: `rotateX(90deg) translateZ(${half}px)` }}>
        <span className={BAND} style={{ left: 0, right: 0, bottom: "18%", height: "12%" }} />
      </div>
      <div className={FACE} style={{ ...faceBox, transform: `rotateY(90deg) translateZ(${half}px)`, background: "oklch(0.2 0.01 260)" }}>
        <span className={BAND} style={{ top: 0, bottom: 0, left: "18%", width: "12%" }} />
      </div>
      <div className={FACE} style={{ ...faceBox, transform: `rotateY(-90deg) translateZ(${half}px)`, background: "oklch(0.2 0.01 260)" }}>
        <span className={BAND} style={{ top: 0, bottom: 0, right: "18%", width: "12%" }} />
      </div>
    </div>
  );
}

/** The setting sun, standing upright at the edge of the floor. */
function Sunset() {
  return (
    <div className="absolute" style={{ left: -44, top: -44, width: 88, height: 44, transformOrigin: "50% 100%", transform: "rotateX(-90deg)" }}>
      <div className="h-[88px] w-[88px] rounded-full border-4 border-sun bg-[oklch(0.76_0.17_55)]" style={{ clipPath: "inset(0 0 50% 0)" }} />
    </div>
  );
}

export function QiblaRound({ round, isLast, onDone }: { round: Qibla; isLast: boolean; onDone: (firstTry: boolean) => void }) {
  // The mat always starts facing away, so the child has to turn it.
  const [angle, setAngle] = useState(round.target + 180);
  const [status, setStatus] = useState<"turning" | "retry" | "correct" | "shown">("turning");
  const tries = useRef(0);
  const locked = status === "correct" || status === "shown";
  const spot = rim(round.target);

  function turn(direction: -1 | 1) {
    if (locked) return;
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
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-card p-4 text-center shadow-soft">
        <h2 className="text-2xl font-extrabold leading-snug">{round.title}</h2>
        <p className="text-lg">{round.hint}</p>
        <ListenButton audio={round.audio} />
      </div>

      <div
        data-testid="qibla-scene"
        data-angle={((angle % 360) + 360) % 360}
        role="img"
        aria-label={round.landmark === "kaaba" ? "একটি গোল মাঠ, তার এক পাশে কাবা ঘর, মাঝখানে জায়নামাজ" : "একটি গোল মাঠ, তার এক পাশে ডুবন্ত সূর্য, মাঝখানে জায়নামাজ"}
        className="flex h-64 items-center justify-center overflow-hidden rounded-[2rem] bg-sky perspective-[700px]"
      >
        <div className="relative rounded-full bg-leaf shadow-soft transform-3d" style={{ width: FLOOR, height: FLOOR, transform: "rotateX(58deg)" }}>
          <div className="absolute inset-5 rounded-full border-4 border-dashed border-card/70" />
          <div className="absolute transform-3d" style={{ left: spot.left, top: spot.top }}>
            {round.landmark === "kaaba" ? <Kaaba /> : <Sunset />}
          </div>
          <div
            className="absolute rounded-xl border-4 border-card bg-primary transition-transform duration-500"
            style={{ left: FLOOR / 2 - 32, top: FLOOR / 2 - 52, width: 64, height: 104, transform: `translateZ(2px) rotate(${angle}deg)` }}
          >
            <div className="mx-auto mt-1 size-0 border-x-8 border-b-[14px] border-x-transparent border-b-sun" />
            <div className="mx-auto mt-1 h-10 w-9 rounded-t-full bg-card/85" />
          </div>
        </div>
      </div>

      {!locked && (
        <div className="grid grid-cols-2 gap-3">
          <BigButton tone="soft" onClick={() => turn(-1)} aria-label="বাম দিকে ঘোরাও">
            <RotateCcw className="size-8" aria-hidden />
          </BigButton>
          <BigButton tone="soft" onClick={() => turn(1)} aria-label="ডান দিকে ঘোরাও">
            <RotateCw className="size-8" aria-hidden />
          </BigButton>
        </div>
      )}

      <div aria-live="polite" className="min-h-8 text-center text-lg font-semibold">
        {status === "retry" && <p className="rounded-2xl bg-sun/60 px-4 py-3 text-sun-foreground">প্রায় হয়ে গেছে! জায়নামাজ আরেকটু ঘোরাও।</p>}
        {status === "correct" && <p className="rounded-2xl bg-leaf px-4 py-3 text-leaf-foreground">{correctFeedback("জায়নামাজ এখন কিবলার দিকে।").text}</p>}
        {status === "shown" && <p className="rounded-2xl bg-sky px-4 py-3 text-sky-foreground">চলো একসাথে দেখি, কিবলা এই দিকে। তুমি খুব ভালো চেষ্টা করেছ!</p>}
      </div>

      {locked ? (
        <BigButton onClick={() => onDone(status === "correct" && tries.current === 0)}>{isLast ? "কুইজে যাই" : "পরের খেলা"}</BigButton>
      ) : (
        <BigButton onClick={check}>
          <Check className="size-7" aria-hidden /> মিলিয়ে দেখি
        </BigButton>
      )}
    </div>
  );
}
