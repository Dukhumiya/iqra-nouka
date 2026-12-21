import { Link } from "@tanstack/react-router";
import { useState, type MouseEvent } from "react";
import { Button } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { CardHeading } from "@/components/kid/CardHeading";
import { CategoryLabel } from "@/components/kid/CategoryLabel";
import { Chip } from "@/components/kid/Chip";
import { GameIcon, gameTone } from "@/components/kid/GameIcon";
import {
  ArrowIcon,
  CheckIcon,
  ChevronIcon,
  GuardianIcon,
  InfoIcon,
  PageIcon,
  SlidersIcon,
  StarIcon,
  TrashIcon,
} from "@/components/kid/Icons";
import { InstallApp } from "@/components/kid/InstallApp";
import { OfflineVoice } from "@/components/kid/OfflineVoice";
import { SegmentTick, segmentClass, segmentTrack } from "@/components/kid/Segmented";
import { POLICY_LINKS } from "@/components/kid/SiteFooter";
import { Stars } from "@/components/kid/Stars";
import { REVIEW_NOTE } from "@/components/policy/PolicyPage";
import { GAMES } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { toBn } from "@/lib/bangla";
import { BREAK_OPTIONS } from "@/lib/break";
import { collectionOf, islandsOf } from "@/lib/collection";
import { stopNarration } from "@/lib/narration";
import { useOfflineReady } from "@/lib/offline";
import { prefersCalm, useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

/** The in-page places the jump chips lead to; each id is on the page. */
export const PARENT_ANCHORS = [
  { id: "অগ্রগতি", label: "অগ্রগতি" },
  { id: "সেটিং", label: "সেটিং" },
  { id: "অফলাইন", label: "অফলাইন" },
  { id: "অ্যাপ-ইনস্টল", label: "অ্যাপ ইনস্টল" },
  { id: "আস্থা", label: "আস্থা" },
  { id: "নীতিমালা", label: "নীতিমালা" },
] as const;

const PROMISES = [
  "কোনো বিজ্ঞাপন নেই।",
  "কোনো ট্র্যাকার নেই।",
  "কোনো বাদ্যযন্ত্র নেই; শুধু কণ্ঠ ও তিলাওয়াত।",
  "স্কোর ও পছন্দ শুধু এই ডিভাইসেই থাকে।",
  "সব খেলা সবসময় খোলা। কিছুক্ষণ পর পর অ্যাপ মমতা দিয়ে বিরতির কথা মনে করিয়ে দেয়।",
];

const ISLANDS = islandsOf(GAMES);
const focusRing = "focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40";
/** The sticky app header never hides a place a chip jumps to. */
const anchor = "scroll-mt-24";

/** "2026-12-19" → "১৯/১২/২০২৬". */
export function banglaDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  if (!year || !month || !date) return "জানা নেই";
  return `${toBn(date)}/${toBn(month)}/${toBn(year)}`;
}

function jump(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: prefersCalm() ? "auto" : "smooth", block: "start" });
}

/** A slim bar: how much of `total` is `value`. */
function Bar({
  value,
  total,
  label,
  className,
  fill,
}: {
  value: number;
  total: number;
  label: string;
  className: string;
  fill: string;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className={cn("h-2 overflow-hidden rounded-full", className)}>
      <div className={cn("h-full rounded-full", fill)} style={{ width: `${percent}%` }} />
      <span className="sr-only">{label}</span>
    </div>
  );
}

function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "grid min-h-16 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-button py-3 text-left",
          focusRing,
        )}
      >
        <span className="min-w-0">
          <span className="block type-body font-bold">{label}</span>
          <span className="block type-small text-soft-ink">{hint}</span>
        </span>
        <span
          className={cn(
            "flex h-9 w-16 items-center rounded-chip p-1 transition-colors",
            checked ? "bg-river" : "bg-sand-deep",
          )}
        >
          <span
            className={cn(
              "size-7 rounded-full bg-card transition-transform",
              checked && "translate-x-7",
            )}
          />
        </span>
      </button>
    </div>
  );
}

/** Everything behind the parent gate. Progress is counted from GAMES and the saved progress. */
export function ParentDashboard() {
  const { progress, ready, clearAll } = useProgress();
  const { settings, update } = useSettings();
  const offlineReady = useOfflineReady();
  const { stickers, totalStars, maxStars } = collectionOf(GAMES, progress);
  const played = stickers.filter((sticker) => sticker.plays > 0).length;
  // ISO days sort as text, so the greatest is the latest.
  const lastDay = stickers.reduce<string | undefined>(
    (latest, { lastDay: day }) => (day && (!latest || day > latest) ? day : latest),
    undefined,
  );
  const islands = ISLANDS.map((island) => {
    const rows = stickers.filter(({ game }) => island.games.includes(game));
    return {
      ...island,
      rows,
      played: rows.filter((row) => row.plays > 0).length,
      stars: rows.reduce((sum, row) => sum + row.stars, 0),
      lastDay: rows.reduce<string | undefined>(
        (latest, { lastDay: day }) => (day && (!latest || day > latest) ? day : latest),
        undefined,
      ),
    };
  });
  // Until the parent opens or closes one, only the island played most recently is open.
  const recent = islands.reduce<(typeof islands)[number] | undefined>(
    (best, island) =>
      island.lastDay && (!best?.lastDay || island.lastDay > best.lastDay) ? island : best,
    undefined,
  );
  const [chosen, setChosen] = useState<string[] | null>(null);
  const firstOpen = (recent ?? islands[0])?.title;
  const openIslands = chosen ?? (firstOpen ? [firstOpen] : []);
  const allOpen = islands.every((island) => openIslands.includes(island.title));
  // Deleting asks once more before anything is removed.
  const [erase, setErase] = useState<"idle" | "confirm" | "done">("idle");

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="type-title">অভিভাবকের পাতা</h1>
        <p className="type-body text-soft-ink">
          আপনার সন্তানের খেলা, সেটিং ও অফলাইন সুবিধা এক জায়গায়।
        </p>
      </header>

      <nav
        aria-label="এই পাতার অংশ"
        className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 py-1"
        data-testid="parent-jump"
      >
        {PARENT_ANCHORS.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(event) => jump(event, id)}
            className={cn("shrink-0 snap-start rounded-chip", focusRing)}
          >
            <Chip className="min-h-11 whitespace-nowrap border border-river/30 px-4">{label}</Chip>
          </a>
        ))}
      </nav>

      <Card className="flex flex-col gap-4" data-testid="parent-summary">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div
            className="flex flex-col justify-between gap-1 rounded-button bg-river-light p-2 text-river-deep"
            data-testid="summary-tile"
          >
            <p
              className="flex flex-wrap items-baseline justify-center gap-x-1 leading-tight"
              data-testid="games-played"
            >
              <span className="type-title leading-tight">{ready ? toBn(played) : "·"}</span>
              <span className="type-small font-bold">/ {toBn(GAMES.length)}</span>
            </p>
            <p className="type-small font-bold leading-snug">খেলা হয়েছে</p>
          </div>
          <div
            className="flex flex-col justify-between gap-1 rounded-button bg-dawn-light p-2 text-dawn-ink"
            data-testid="summary-tile"
          >
            <p
              className="flex flex-wrap items-baseline justify-center gap-x-1 leading-tight"
              data-testid="parent-stars"
            >
              <span className="type-title leading-tight">{ready ? toBn(totalStars) : "·"}</span>
              <span className="type-small font-bold">/ {toBn(maxStars)}</span>
            </p>
            <p className="type-small font-bold leading-snug">মোট তারা</p>
          </div>
          <div
            className="flex flex-col justify-between gap-1 rounded-button bg-sky-light p-2 text-sky-deep"
            data-testid="summary-tile"
          >
            <p
              className="flex flex-wrap items-baseline justify-center leading-tight"
              data-testid="last-played"
            >
              {lastDay ? (
                <>
                  <span className="type-title leading-tight">
                    {banglaDay(lastDay).split("/").slice(0, 2).join("/")}
                  </span>
                  <span className="type-small font-bold">
                    /{banglaDay(lastDay).split("/").slice(2).join("/")}
                  </span>
                </>
              ) : (
                <span className="type-title leading-tight">এখনো নয়</span>
              )}
            </p>
            <p className="type-small font-bold leading-snug">শেষ খেলা</p>
          </div>
        </div>
        <Bar
          value={totalStars}
          total={maxStars}
          label={`${toBn(maxStars)}টি তারার মধ্যে ${toBn(totalStars)}টি পাওয়া হয়েছে`}
          className="bg-sand-deep"
          fill="bg-river"
        />
      </Card>

      <Card
        id="অগ্রগতি"
        aria-labelledby="parent-progress"
        role="group"
        className={cn("flex flex-col gap-2", anchor)}
      >
        <CardHeading id="parent-progress" icon={StarIcon}>
          প্রতিটি দ্বীপের অগ্রগতি
        </CardHeading>
        <button
          type="button"
          onClick={() => setChosen(allOpen ? [] : islands.map((island) => island.title))}
          className={cn(
            "min-h-11 self-start rounded-button type-small font-bold text-river-deep underline underline-offset-4",
            focusRing,
          )}
        >
          {allOpen ? "সব বন্ধ করুন" : "সব খুলুন"}
        </button>
        <div className="flex flex-col divide-y-2 divide-sand-deep">
          {islands.map((island) => (
            <details
              key={island.title}
              data-category-theme={island.theme}
              data-testid="parent-island"
              className="group py-2"
              open={openIslands.includes(island.title)}
              onToggle={(event) => {
                const isOpen = event.currentTarget.open;
                if (isOpen === openIslands.includes(island.title)) return;
                setChosen(
                  isOpen
                    ? [...openIslands, island.title]
                    : openIslands.filter((title) => title !== island.title),
                );
              }}
            >
              <summary
                className={cn(
                  "grid min-h-16 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-button py-2 [&::-webkit-details-marker]:hidden",
                  focusRing,
                )}
              >
                <span className="flex min-w-0 flex-col items-start gap-2">
                  <CategoryLabel category={island} />
                  <span className="type-small font-bold text-ink" data-testid="island-counts">
                    {toBn(island.played)}/{toBn(island.rows.length)} খেলা · {toBn(island.stars)}/
                    {toBn(island.rows.length * 3)} তারা
                  </span>
                  <Bar
                    value={island.stars}
                    total={island.rows.length * 3}
                    label={`${toBn(island.rows.length * 3)}টি তারার মধ্যে ${toBn(island.stars)}টি`}
                    className="category-tint category-card-line w-full"
                    fill="category-bar"
                  />
                </span>
                <ChevronIcon className="size-6 shrink-0 text-soft-ink transition-transform group-open:rotate-180" />
              </summary>
              <ul className="category-tint mt-1 flex flex-col rounded-card px-3">
                {island.rows.map(({ game, stars, plays, lastDay: day }) => (
                  <li
                    key={game.id}
                    className={cn(
                      "category-divider grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b py-3 last:border-b-0",
                      plays === 0 ? "text-soft-ink" : "text-ink",
                    )}
                    data-testid="parent-game"
                  >
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-full",
                        gameTone(game.id),
                      )}
                    >
                      <GameIcon id={game.id} className="size-9" />
                    </span>
                    <span className="min-w-0">
                      <span className="block type-body font-bold leading-snug">{game.title}</span>
                      <span className="block type-small text-soft-ink">
                        {plays === 0
                          ? "এখনো খেলা হয়নি"
                          : `${toBn(plays)} বার · শেষ খেলা: ${day ? banglaDay(day) : "জানা নেই"}`}
                      </span>
                    </span>
                    <Stars count={stars} size="sm" />
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </Card>

      <Card
        id="সেটিং"
        aria-labelledby="parent-settings"
        role="group"
        className={cn("flex flex-col gap-2", anchor)}
      >
        <CardHeading id="parent-settings" icon={SlidersIcon}>
          সেটিং
        </CardHeading>
        <div className="flex flex-col divide-y-2 divide-sand-deep">
          <Switch
            label="শব্দ"
            hint="বন্ধ রাখলে কোনো কণ্ঠ বা তিলাওয়াত বাজবে না।"
            checked={settings.sound}
            onChange={(sound) => {
              if (!sound) stopNarration();
              update({ sound });
            }}
          />
          <Switch
            label="নড়াচড়া কমাও"
            hint="চালু রাখলে মেঘ, ঢেউ ও ছবির নড়াচড়া থেমে থাকবে।"
            checked={settings.calm}
            onChange={(calm) => update({ calm })}
          />
          <div role="radiogroup" aria-labelledby="break-label" className="flex flex-col gap-2 py-3">
            <p id="break-label" className="type-body font-bold">
              বিরতির কথা মনে করানো
            </p>
            <p className="type-small text-soft-ink">
              এতক্ষণ খেলার পর অ্যাপ বিরতির কথা বলে। কিছু বন্ধ হয় না; শিশু চাইলে আবার খেলতে পারে।
            </p>
            <div className={cn(segmentTrack, "grid-cols-4")}>
              {BREAK_OPTIONS.map((minutes) => {
                const selected = settings.breakMinutes === minutes;
                return (
                  <button
                    key={minutes}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => update({ breakMinutes: minutes })}
                    className={segmentClass(selected, "min-h-16 flex-col gap-0")}
                  >
                    <span className="flex items-center gap-1">
                      <SegmentTick selected={selected} />
                      <span className={minutes === 0 ? "type-body font-bold" : "text-xl font-bold"}>
                        {minutes === 0 ? "বন্ধ" : toBn(minutes)}
                      </span>
                    </span>
                    {minutes !== 0 && <span className="type-small">মিনিট</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      <div id="অফলাইন" className={anchor}>
        <OfflineVoice pagesReady={offlineReady} />
      </div>
      {/* Nothing is shown here once the app is installed. */}
      <div id="অ্যাপ-ইনস্টল" className={cn(anchor, "empty:hidden")}>
        <InstallApp />
      </div>

      <Card
        id="আস্থা"
        aria-labelledby="parent-trust"
        role="group"
        className={cn("flex flex-col gap-3", anchor)}
        data-testid="parent-trust"
      >
        <CardHeading id="parent-trust" icon={GuardianIcon}>
          আস্থা ও স্বচ্ছতা
        </CardHeading>
        <ul className="flex flex-col gap-3 type-body">
          {PROMISES.map((promise) => (
            <li key={promise} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
              <span className="mt-0.5 flex size-7 items-center justify-center rounded-full bg-paddy-light text-paddy-deep">
                <CheckIcon className="size-4" />
              </span>
              {promise}
            </li>
          ))}
        </ul>
        <p className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-button bg-sand p-3 type-body">
          <InfoIcon className="mt-0.5 size-7 text-river" />
          {REVIEW_NOTE}
        </p>
      </Card>

      <Card
        id="নীতিমালা"
        aria-labelledby="parent-policies"
        role="group"
        className={cn("flex flex-col gap-1", anchor)}
      >
        <CardHeading id="parent-policies" icon={PageIcon}>
          নীতিমালা ও যোগাযোগ
        </CardHeading>
        <ul className="flex flex-col divide-y-2 divide-sand-deep">
          {POLICY_LINKS.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className={cn(
                  "grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-button type-body font-bold text-river-deep",
                  focusRing,
                )}
              >
                {link.label}
                <ArrowIcon className="size-6" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <hr className="mt-4 border-t border-sand-deep" />
      <Card aria-labelledby="parent-erase" role="group" className="flex flex-col gap-3">
        <CardHeading id="parent-erase" icon={TrashIcon}>
          এই ডিভাইসের তথ্য
        </CardHeading>
        <p className="type-body text-soft-ink">
          তারা, স্কোর ও পছন্দ শুধু এই ফোন বা ব্রাউজারে রাখা আছে। চাইলে সব মুছে ফেলতে পারেন।
        </p>
        {erase === "confirm" ? (
          <>
            <p className="type-body font-bold">
              সব তারা, স্কোর ও পছন্দ মুছে যাবে। এগুলো আর ফেরত আনা যাবে না। মুছবেন?
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                clearAll();
                setErase("done");
              }}
            >
              হ্যাঁ, সব মুছুন
            </Button>
            <Button variant="ghost" onClick={() => setErase("idle")}>
              না, থাক
            </Button>
          </>
        ) : (
          <Button variant="ghost" onClick={() => setErase("confirm")}>
            আমার ডিভাইসের সব তথ্য মুছুন
          </Button>
        )}
        <div aria-live="polite" className="type-body font-bold text-river-deep">
          {erase === "done" && "এই ডিভাইসের সব তথ্য মুছে ফেলা হয়েছে।"}
        </div>
      </Card>
    </>
  );
}
