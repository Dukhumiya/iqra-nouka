import { Link } from "@tanstack/react-router";
import { Button, buttonClass } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { Noor } from "@/components/kid/Noor";
import { restartBreakClock } from "@/lib/break";
import { stopNarration } from "@/lib/narration";

/**
 * The gentle break reminder. It only ever appears between two screens of a lesson, never in the
 * middle of one. Nothing is locked and nothing counts down: the child may rest or play on.
 */
export function BreakCard({ onContinue }: { onContinue: () => void }) {
  return (
    <main
      data-testid="break-card"
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-5 px-4 py-10"
    >
      <Noor className="w-36" />
      <Card tone="dawn-light" className="flex flex-col items-center gap-2 p-6 text-center">
        <h1 className="type-title leading-snug">অনেকক্ষণ খেললে!</h1>
        <p className="text-xl font-semibold leading-relaxed">
          চলো, একটু পানি খাই, চোখ বিশ্রাম দিই।
        </p>
      </Card>
      <Link
        to="/"
        onClick={() => {
          stopNarration();
          restartBreakClock();
        }}
        className={buttonClass("secondary")}
      >
        একটু বিশ্রাম নিই
      </Link>
      <Button
        variant="ghost"
        onClick={() => {
          restartBreakClock();
          onContinue();
        }}
      >
        আরেকটু খেলি
      </Button>
    </main>
  );
}
