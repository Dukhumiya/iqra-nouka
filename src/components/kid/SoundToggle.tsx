import { stopNarration } from "@/lib/narration";
import { useSettings } from "@/lib/settings";
import { buttonClass } from "./Button";
import { SpeakerIcon, SpeakerOffIcon } from "./Icons";

/** Sound on or off for the whole app; the choice stays on the device. */
export function SoundToggle({ className }: { className?: string }) {
  const { settings, update } = useSettings();
  return (
    <button
      type="button"
      aria-label={settings.sound ? "শব্দ বন্ধ করি" : "শব্দ চালু করি"}
      aria-pressed={!settings.sound}
      onClick={() => {
        if (settings.sound) stopNarration();
        update({ sound: !settings.sound });
      }}
      className={buttonClass("icon", className)}
    >
      {settings.sound ? (
        <SpeakerIcon className="size-8" />
      ) : (
        <SpeakerOffIcon className="size-8 text-soft-ink" />
      )}
    </button>
  );
}
