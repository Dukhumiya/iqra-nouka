import { useState } from "react";
import { applyUpdate, useUpdateReady } from "@/lib/offline";
import { Button } from "./Button";
import { Card } from "./Card";

let dismissedThisVisit = false;

export function UpdateNotice() {
  const ready = useUpdateReady();
  const [dismissed, setDismissed] = useState(dismissedThisVisit);
  if (!ready || dismissed) return null;
  return (
    <Card role="status" className="mx-auto my-4 flex w-[calc(100%-2rem)] max-w-md flex-col gap-3">
      <p className="type-body font-bold">নৌকায় নতুন কিছু এসেছে।</p>
      <Button onClick={applyUpdate}>এখন নতুন করি</Button>
      <Button variant="ghost" onClick={() => { dismissedThisVisit = true; setDismissed(true); }}>পরে</Button>
    </Card>
  );
}