import { Button } from "@/components/kid/Button";
import { ListenButton } from "@/components/kid/ListenButton";

/** The end of a free-play round: these rounds cannot be failed, so there is only a kind word and the way on. */
export function RoundDone({
  text,
  audio,
  isLast,
  onNext,
}: {
  text: string;
  audio: string;
  isLast: boolean;
  onNext: () => void;
}) {
  return (
    <>
      <div
        data-testid="round-done"
        className="flex flex-col items-center gap-3 rounded-card bg-paddy-light px-4 py-4 text-center text-xl font-semibold text-paddy-deep"
      >
        <p>{text}</p>
        <ListenButton audio={audio} label="শুনি" tone="card" />
      </div>
      <Button onClick={onNext}>{isLast ? "কুইজে যাই" : "পরের খেলা"}</Button>
    </>
  );
}

/** The top of a free-play round: what to do, and the voice that says it. */
export function RoundPrompt({ prompt, audio }: { prompt: string; audio: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card bg-card p-5 text-center shadow-soft">
      <h2 className="type-title leading-snug">{prompt}</h2>
      <ListenButton audio={audio} label="শুনি" />
    </div>
  );
}
