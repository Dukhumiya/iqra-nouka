import { useEffect, useState } from "react";
import { toBn } from "@/lib/bangla";
import { gateOpens, makeGateQuestion, type GateQuestion } from "@/lib/parent-gate";
import { Button } from "./Button";
import { Card } from "./Card";
import { GuardianIcon } from "./Icons";

/** A sum in Bangla words stands between a child and the parent page. A wrong answer only brings a new sum. */
export function ParentGate({ onOpen, firstQuestion }: { onOpen: () => void; firstQuestion?: GateQuestion }) {
  const [question, setQuestion] = useState<GateQuestion | null>(firstQuestion ?? null);
  const [typed, setTyped] = useState("");
  const [retry, setRetry] = useState(false);

  // The sum is made in the browser, so the server-rendered page and the first render agree.
  useEffect(() => {
    setQuestion((current) => current ?? makeGateQuestion());
  }, []);

  function submit() {
    if (!question) return;
    if (gateOpens(question, typed)) {
      onOpen();
      return;
    }
    setTyped("");
    setRetry(true);
    setQuestion(makeGateQuestion());
  }

  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <GuardianIcon className="size-14 text-river" />
      <h1 className="type-title">এই পাতা অভিভাবকের জন্য</h1>
      <p className="type-body text-soft-ink">যোগফলটি সংখ্যায় লিখুন:</p>
      <p className="type-display text-river-deep" data-testid="gate-question">
        {question ? question.text : "…"}
      </p>
      <p
        aria-label="আপনার উত্তর"
        role="status"
        className="flex min-h-16 w-40 items-center justify-center rounded-button border-2 border-sand-deep bg-sand type-display leading-none"
      >
        {typed ? toBn(Number(typed)) : <span className="text-sand-deep">০</span>}
      </p>
      <div aria-live="polite" className="min-h-7 type-body text-soft-ink">
        {retry && "মিলল না। নতুন একটি প্রশ্ন দিলাম, আবার চেষ্টা করুন।"}
      </div>
      <div className="grid w-full grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((digit) => (
          <Button
            key={digit}
            variant="ghost"
            className="px-0 type-title"
            aria-label={`সংখ্যা ${toBn(digit)}`}
            onClick={() => {
              setRetry(false);
              setTyped((t) => (t.length < 2 ? `${t}${digit}` : t));
            }}
          >
            {toBn(digit)}
          </Button>
        ))}
      </div>
      <div className="grid w-full grid-cols-2 gap-3">
        <Button variant="ghost" onClick={() => setTyped("")}>
          মুছি
        </Button>
        <Button variant="secondary" className="min-h-16 text-xl" onClick={submit} disabled={!typed}>
          ভেতরে যাই
        </Button>
      </div>
    </Card>
  );
}
