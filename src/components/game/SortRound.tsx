import { useRef, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, Check, GripVertical } from "lucide-react";
import type { LessonStep } from "@/games/types";
import { MAX_SORT_TRIES, misplaced } from "@/lib/scoring";
import { playNarration } from "@/lib/narration";
import { toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { BigButton } from "@/components/kid/BigButton";

type Status = "arranging" | "correct" | "shown";

function shuffled(ids: string[]): string[] {
  const copy = [...ids];
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const a = copy[i];
      const b = copy[j];
      if (a !== undefined && b !== undefined) {
        copy[i] = b;
        copy[j] = a;
      }
    }
    if (misplaced(copy, ids).length > 0) return copy;
  }
  return [...ids].reverse();
}

function SortCard({
  step,
  index,
  total,
  wrong,
  locked,
  onMove,
}: {
  step: LessonStep;
  index: number;
  total: number;
  wrong: boolean;
  locked: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
    disabled: locked,
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      data-testid="sort-card"
      className={cn(
        "flex items-center gap-2 rounded-3xl border-2 bg-card p-2 select-none",
        isDragging ? "z-10 border-primary shadow-soft" : "border-border",
        wrong && "animate-kid-wiggle border-sun-deep bg-sun/50",
        locked && "border-primary bg-leaf/50",
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-2xl", !locked && "cursor-grab active:cursor-grabbing")}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-extrabold text-secondary-foreground">
          {toBn(index + 1)}
        </span>
        <img src={step.image} alt="" width={64} height={64} className="size-16 shrink-0 rounded-2xl object-cover" draggable={false} />
        <span className="min-w-0 flex-1 text-lg font-bold leading-snug">{step.title}</span>
        {!locked && <GripVertical className="size-6 shrink-0 text-muted-foreground" aria-hidden />}
      </div>
      {!locked && (
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label={`${step.title} উপরে নাও`}
            className="flex size-9 items-center justify-center rounded-xl bg-secondary text-secondary-foreground disabled:opacity-30"
          >
            <ArrowUp className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label={`${step.title} নিচে নাও`}
            className="flex size-9 items-center justify-center rounded-xl bg-secondary text-secondary-foreground disabled:opacity-30"
          >
            <ArrowDown className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </li>
  );
}

export function SortRound({
  title,
  steps,
  isLast,
  onDone,
}: {
  title: string;
  /** Steps in the correct order. */
  steps: LessonStep[];
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
  const correct = steps.map((s) => s.id);
  const [order, setOrder] = useState<string[]>(() => shuffled(correct));
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  // A ref, so two quick taps never read a stale count.
  const tries = useRef(0);
  const [status, setStatus] = useState<Status>("arranging");
  const [hint, setHint] = useState("");

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const byId = new Map(steps.map((s) => [s.id, s]));
  const locked = status !== "arranging";
  const title_ = (id: string | number) => byId.get(String(id))?.title ?? "";

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setWrongIds([]);
    setOrder((prev) => arrayMove(prev, prev.indexOf(String(active.id)), prev.indexOf(String(over.id))));
  }

  function move(index: number, direction: -1 | 1) {
    setWrongIds([]);
    setOrder((prev) => arrayMove(prev, index, index + direction));
  }

  function check() {
    const wrong = misplaced(order, correct);
    if (wrong.length === 0) {
      setStatus("correct");
      setWrongIds([]);
      setHint("");
      playNarration("play-right");
      return;
    }
    tries.current += 1;
    if (tries.current >= MAX_SORT_TRIES) {
      setOrder(correct);
      setWrongIds([]);
      setHint("");
      setStatus("shown");
      playNarration("play-shown");
      return;
    }
    setWrongIds(wrong);
    const firstWrong = order.findIndex((id, i) => id !== correct[i]);
    const shouldBe = byId.get(correct[firstWrong] ?? "")?.title ?? "";
    const before = firstWrong > 0 ? byId.get(correct[firstWrong - 1] ?? "")?.title : undefined;
    setHint(before ? `একটু সাহায্য: «${before}»-এর পরে আসে «${shouldBe}»।` : `একটু সাহায্য: সবার আগে আসে «${shouldBe}»।`);
    playNarration("play-retry");
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-center text-2xl font-extrabold">{title}</h2>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        accessibility={{
          screenReaderInstructions: { draggable: "সরাতে স্পেস চাপো, তীর দিয়ে সরাও, আবার স্পেস চেপে রাখো।" },
          announcements: {
            onDragStart: ({ active }) => `${title_(active.id)} তোলা হয়েছে।`,
            onDragOver: ({ active, over }) => (over ? `${title_(active.id)} এখন ${title_(over.id)}-এর জায়গায়।` : undefined),
            onDragEnd: ({ active, over }) => (over ? `${title_(active.id)} রাখা হয়েছে ${title_(over.id)}-এর জায়গায়।` : undefined),
            onDragCancel: ({ active }) => `${title_(active.id)} আগের জায়গায় ফিরে গেছে।`,
          },
        }}
      >
        <SortableContext items={order} strategy={verticalListSortingStrategy}>
          <ol className="flex flex-col gap-2" aria-label={title}>
            {order.map((id, index) => {
              const step = byId.get(id);
              if (!step) return null;
              return (
                <SortCard
                  key={id}
                  step={step}
                  index={index}
                  total={order.length}
                  wrong={wrongIds.includes(id)}
                  locked={locked}
                  onMove={(direction) => move(index, direction)}
                />
              );
            })}
          </ol>
        </SortableContext>
      </DndContext>

      <div aria-live="polite" className="min-h-8 text-center text-lg font-semibold">
        {status === "arranging" && wrongIds.length > 0 && (
          <p className="rounded-2xl bg-sun/60 px-4 py-3 text-sun-foreground">
            প্রায় হয়ে গেছে! হলুদ ছবিগুলো আরেকবার সাজিয়ে দেখো। {hint}
          </p>
        )}
        {status === "correct" && <p className="rounded-2xl bg-leaf px-4 py-3 text-leaf-foreground">মাশাআল্লাহ! একদম ঠিক হয়েছে। 🌟</p>}
        {status === "shown" && (
          <p className="rounded-2xl bg-sky px-4 py-3 text-sky-foreground">চলো একসাথে দেখি, ঠিক ক্রম এটা। তুমি খুব ভালো চেষ্টা করেছ!</p>
        )}
      </div>

      {status === "arranging" ? (
        <BigButton onClick={check}>
          <Check className="size-7" aria-hidden /> মিলিয়ে দেখি
        </BigButton>
      ) : (
        <BigButton onClick={() => onDone(status === "correct" && tries.current === 0)}>{isLast ? "কুইজে যাই" : "পরের খেলা"}</BigButton>
      )}
    </div>
  );
}
