import { Link } from "@tanstack/react-router";
import { bigButtonClass } from "@/components/kid/BigButton";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { stopNarration } from "@/lib/narration";

/** Shown when today's lessons are finished. */
export function GoodbyeCard() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[2rem] bg-sun p-6 text-center text-sun-foreground">
      <h2 className="text-3xl font-extrabold leading-tight">আজকের মতো যথেষ্ট!</h2>
      <p className="text-xl font-bold">আলহামদুলিল্লাহ, এবার খেলাধুলা করো।</p>
      <p className="text-lg">কাল আবার দেখা হবে, ইনশাআল্লাহ। 🌙</p>
      <ListenButton audio="home-bye" className="bg-card text-foreground shadow-[0_5px_0_0_var(--sun-deep)]" />
    </div>
  );
}

export function Goodbye() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-5 px-4 py-10">
      <Noor className="w-40" priority />
      <GoodbyeCard />
      <Link to="/" onClick={() => stopNarration()} className={bigButtonClass("soft")}>
        হোমে ফিরি
      </Link>
    </main>
  );
}
