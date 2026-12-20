import { Link } from "@tanstack/react-router";
import { buttonClass } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { stopNarration } from "@/lib/narration";

/** Shown when today's lessons are finished. */
export function GoodbyeCard() {
  return (
    <Card tone="dawn-light" className="flex flex-col items-center gap-3 p-6 text-center">
      <h2 className="type-title leading-snug">আজকের মতো যথেষ্ট!</h2>
      <p className="text-xl font-bold">আলহামদুলিল্লাহ, এবার খেলাধুলা করো।</p>
      <p className="type-body">কাল আবার দেখা হবে, ইনশাআল্লাহ।</p>
      <ListenButton audio="home-bye" tone="card" />
    </Card>
  );
}

export function Goodbye() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-5 px-4 py-10">
      <Noor className="w-40" priority />
      <GoodbyeCard />
      <Link to="/" onClick={() => stopNarration()} className={buttonClass("ghost")}>
        নদীতে ফিরি
      </Link>
    </main>
  );
}
