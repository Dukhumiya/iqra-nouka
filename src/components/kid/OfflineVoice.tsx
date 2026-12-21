import { useEffect, useState } from "react";
import { GAMES } from "@/games/registry";
import { ALL_CLIPS, clipsForGame, clipsForGames } from "@/lib/audio-packs";
import {
  bytesOf,
  deleteVoice,
  formatMB,
  refreshVoice,
  saveVoice,
  stopSaving,
  usedBytes,
  useVoice,
} from "@/lib/audio-save";
import { toBn } from "@/lib/bangla";
import { islandsOf } from "@/lib/collection";
import { updateSettings } from "@/lib/settings";
import { Button } from "./Button";
import { Card } from "./Card";
import { CategoryLabel } from "./CategoryLabel";
import { CardHeading } from "./CardHeading";
import { CheckIcon, SaveIcon } from "./Icons";
import { ProgressBeads } from "./ProgressBeads";

const NO_ROOM = "ফোনে জায়গা কম। কিছু জায়গা খালি করে আবার চেষ্টা করুন।";
const BEADS = Array.from({ length: 10 }, (_, index) => `${toBn((index + 1) * 10)}%`);
const ISLANDS = islandsOf(GAMES).map((island) => ({
  ...island,
  clips: clipsForGames(island.games),
}));
const GAME_CLIPS = GAMES.map(clipsForGame);

/** Parent page: keep the voice on this phone, island by island or all at once, and free it again. */
export function OfflineVoice({ pagesReady }: { pagesReady: boolean }) {
  const { index, saved, job, available } = useVoice();
  const [used, setUsed] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState(false);
  const running = job?.running === true;
  const savedCount = saved.size;

  useEffect(() => {
    void refreshVoice();
  }, []);
  useEffect(() => {
    void usedBytes().then(setUsed);
  }, [savedCount, running]);

  const gamesReady = GAME_CLIPS.filter((clips) => clips.every((id) => saved.has(id))).length;
  const allSaved = available && ALL_CLIPS.every((id) => saved.has(id));

  async function keep(ids: readonly string[], label: string, everything = false) {
    setNotice("");
    setConfirming(false);
    try {
      await navigator.storage?.persist?.();
    } catch {
      /* The clips are still saved. */
    }
    if (everything) updateSettings({ offlineAllAudio: true });
    const result = await saveVoice(ids, label);
    if (result === "no-room") {
      if (everything) updateSettings({ offlineAllAudio: false });
      setNotice(NO_ROOM);
    }
  }

  return (
    <Card
      aria-labelledby="offline-voice"
      role="group"
      className="flex flex-col gap-3"
      data-testid="offline-voice"
    >
      <CardHeading id="offline-voice" icon={SaveIcon}>
        ইন্টারনেট ছাড়া খেলা
      </CardHeading>
      <ul className="flex flex-col gap-1 rounded-button bg-sand p-3 type-body" role="status">
        <li>
          অ্যাপের পাতা: <strong>{pagesReady ? "জমা আছে" : "এখনো জমা হয়নি"}</strong>
        </li>
        <li data-testid="voice-games">
          কণ্ঠ জমা আছে:{" "}
          <strong>
            {toBn(gamesReady)}/{toBn(GAMES.length)}
          </strong>{" "}
          টি খেলা
        </li>
        {used !== null && <li>ফোনে ব্যবহৃত জায়গা: প্রায় {formatMB(used)}</li>}
      </ul>
      {!available && (
        <p className="type-small text-soft-ink">
          প্রকাশিত অ্যাপটি একবার ইন্টারনেট চালু রেখে খুললে এখান থেকে কণ্ঠ জমানো যাবে।
        </p>
      )}

      {running && job ? (
        <div
          className="flex flex-col gap-3 rounded-button bg-river-light p-4 text-river-deep"
          data-testid="voice-progress"
        >
          <p className="type-body font-bold" aria-live="polite">
            {job.label}: {toBn(job.done)}/{toBn(job.total)}
          </p>
          <ProgressBeads
            steps={BEADS}
            current={job.total === 0 ? 10 : Math.floor((job.done / job.total) * 10)}
            label="কণ্ঠ জমা হচ্ছে"
          />
          <Button variant="ghost" onClick={stopSaving}>
            থামাই
          </Button>
        </div>
      ) : (
        <Button
          variant="secondary"
          disabled={!available || allSaved}
          onClick={() => void keep(ALL_CLIPS, "সব খেলার কণ্ঠ", true)}
        >
          <span className="flex flex-col leading-snug">
            <span>সব খেলার কণ্ঠ ফোনে রাখি</span>
            {index && (
              <span className="type-small font-bold">প্রায় {formatMB(index.totalBytes)}</span>
            )}
          </span>
        </Button>
      )}
      <p className="type-small text-soft-ink">Wi-Fi চালু থাকলে ভালো।</p>

      <ul className="flex flex-col divide-y-2 divide-sand">
        {ISLANDS.map((island) => {
          const complete = available && island.clips.every((id) => saved.has(id));
          return (
            <li
              key={island.title}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
              data-testid="voice-island"
            >
              <span className="flex min-w-0 flex-col items-start gap-1">
                <CategoryLabel category={island} />
                {index && (
                  <span className="type-small text-soft-ink">
                    প্রায় {formatMB(bytesOf(island.clips, index))}
                  </span>
                )}
              </span>
              {complete ? (
                <span
                  data-category-theme={island.theme}
                  className="category-label flex size-12 items-center justify-center rounded-full"
                >
                  <CheckIcon className="size-7" />
                  <span className="sr-only">জমা আছে</span>
                </span>
              ) : (
                <Button
                  variant="ghost"
                  className="w-auto px-5"
                  disabled={!available || running}
                  aria-label={`${island.title}: রাখি`}
                  onClick={() => void keep(island.clips, island.title)}
                >
                  রাখি
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      <div aria-live="polite" className="type-body font-bold text-river-deep">
        {notice}
        {!notice &&
          job &&
          !job.running &&
          (job.failed > 0
            ? `${toBn(job.failed)}টি কণ্ঠ জমা হয়নি। ইন্টারনেট চালু রেখে আবার চেষ্টা করুন।`
            : job.done < job.total
              ? "থামানো হয়েছে। যা জমেছে তা ফোনে আছে।"
              : "আলহামদুলিল্লাহ, কণ্ঠ ফোনে জমা হয়েছে।")}
      </div>

      {confirming ? (
        <div
          role="alertdialog"
          aria-labelledby="voice-delete-ask"
          className="flex flex-col gap-3 rounded-button bg-sand p-4"
        >
          <p id="voice-delete-ask" className="type-body font-bold">
            জমানো সব কণ্ঠ মুছে যাবে। অ্যাপের পাতা, তারা ও স্কোর থাকবে। মুছবেন?
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setConfirming(false);
              setNotice("");
              void deleteVoice().then(() => setNotice("জমানো কণ্ঠ মুছে ফেলা হয়েছে।"));
            }}
          >
            হ্যাঁ, মুছুন
          </Button>
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            না, থাক
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          disabled={!available || savedCount === 0}
          onClick={() => setConfirming(true)}
        >
          জমানো কণ্ঠ মুছে জায়গা খালি করি
        </Button>
      )}
    </Card>
  );
}
