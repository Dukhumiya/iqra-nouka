import { useEffect, useState } from "react";
import { toBn } from "@/lib/bangla";
import { gateOpens, makeGateQuestion, type GateQuestion } from "@/lib/parent-gate";
import { Button } from "./Button";
import { Card } from "./Card";
import { GuardianIcon } from "./Icons";

/** A small sum stands between a child and the parent page. A wrong answer only brings a new sum. */
export function ParentGate({
  onOpen,
  firstQuestion,
}: {
  onOpen: () => void;
  firstQuestion?: GateQuestion;
}) {
  const [question, setQuestion] = useState<GateQuestion | null>(firstQuestion ?? null);
  const [typed, setTyped] = useState("");
  const [retry, setRetry] = useState(false);

  // The sum is made in the browser, so the server-rendered page and the first render agree.
  useEffect(() => {
    setQuestion((current) => current ?? makeGateQuestion());
  }, []);

  function newQuestion(afterMistake: boolean) {
    setTyped("");
    setRetry(afterMistake);
    setQuestion(makeGateQuestion());
  }

  function submit() {
    if (!question) return;
    if (gateOpens(question, typed)) onOpen();
    else newQuestion(true);
  }

  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <GuardianIcon className="size-14 text-river" />
      <h1 className="type-title">এই পাতা অভিভাবকের জন্য</h1>
      <p
        className="text-center text-4xl font-bold leading-normal text-river-deep"
        data-testid="gate-question"
      >
        {question ? question.text : "…"}
      </p>
      <p className="type-body text-soft-ink">উত্তরটি নিচের বোতাম চেপে লিখুন</p>
      <p
        aria-label="আপনার উত্তর"
        role="status"
        className="flex min-h-16 w-40 items-center justify-center rounded-button border-2 border-sand-deep bg-sand type-display leading-none"
      >
        {typed ? (
          typed.replace(/\d/g, (digit) => toBn(Number(digit)))
        ) : (
          <span className="text-sand-deep">০</span>
        )}
      </p>
      <div aria-live="polite" className="min-h-7 type-body font-bold text-river-deep">
        {retry && "আবার চেষ্টা করুন"}
      </div>
      <div className="grid w-full grid-cols-4 gap-2">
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
        <Button variant="ghost" className="col-span-2" onClick={() => setTyped("")}>
          মুছি
        </Button>
      </div>
      <Button variant="secondary" onClick={submit} disabled={!typed}>
        ভেতরে যাই
      </Button>
      <Button
        variant="ghost"
        className="w-auto px-6 type-body font-bold"
        onClick={() => newQuestion(false)}
      >
        নতুন প্রশ্ন
      </Button>
    </Card>
  );
}
