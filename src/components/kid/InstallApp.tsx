import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { MenuDotsIcon, ShareIcon } from "./Icons";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Device = "android" | "ios";

const DEVICES: { id: Device; label: string }[] = [
  { id: "android", label: "অ্যান্ড্রয়েড" },
  { id: "ios", label: "আইফোন / আইপ্যাড" },
];

const inlineIcon = "mx-1 inline size-6 rounded-md bg-sand p-0.5 align-text-bottom text-river-deep";

/** iPhones and iPads (an iPad may call itself a Mac, but it has a touch screen). */
function deviceOf(userAgent: string, touchPoints: number): Device {
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)
    ? "ios"
    : "android";
}

export function InstallApp() {
  const [device, setDevice] = useState<Device>("android");
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hasSW, setHasSW] = useState(false);

  useEffect(() => {
    setHasSW("serviceWorker" in navigator);
    const standalone = window.matchMedia("(display-mode: standalone)");
    const sync = () =>
      setInstalled(
        standalone.matches ||
          (navigator as Navigator & { standalone?: boolean }).standalone === true,
      );
    const capture = (event: Event) => {
      if (!("prompt" in event) || !("userChoice" in event)) return;
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const complete = () => {
      setInstalled(true);
      setPrompt(null);
    };
    sync();
    setDevice(deviceOf(navigator.userAgent, navigator.maxTouchPoints));
    standalone.addEventListener("change", sync);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", complete);
    return () => {
      standalone.removeEventListener("change", sync);
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);

  async function install() {
    if (!prompt || busy) return;
    setBusy(true);
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      // The browser menu remains available if its install dialog cannot open.
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  }

  if (installed) return null;

  return (
    <section
      aria-label="অ্যাপ ইনস্টল"
      className="flex flex-col gap-3 rounded-card bg-card p-5 shadow-soft"
    >
      <h2 className="text-xl font-bold">অভিভাবকের জন্য: মোবাইলে রাখুন</h2>
      <p className="type-body text-soft-ink">
        হোম স্ক্রিনে "{SITE.nameBn}" আইকন থেকে খুলতে পারবেন। {hasSW ? "একবার ইন্টারনেটে খুললে পরে ইন্টারনেট ছাড়াও চলবে।" : "ইন্টারনেট লাগবে।"}
      </p>
      {hasSW && <p className="type-small text-soft-ink">আইফোনে: হোম স্ক্রিনের আইকন থেকে প্রথমবার ইন্টারনেট চালু রেখে খুলুন।</p>}
      {prompt ? (
        <Button onClick={install} disabled={busy}>
          {busy ? "ইনস্টল খুলছে…" : "ফোনে অ্যাপটি রাখুন"}
        </Button>
      ) : (
        <>
          <h3 className="type-body font-bold">ইনস্টল করার নিয়ম</h3>
          <div role="tablist" aria-label="কোন ফোন" className="grid grid-cols-2 gap-2">
            {DEVICES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`install-tab-${item.id}`}
                aria-selected={device === item.id}
                aria-controls="install-steps"
                onClick={() => setDevice(item.id)}
                className={cn(
                  "min-h-16 rounded-button border-2 px-2 type-body font-bold leading-snug focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                  device === item.id
                    ? "border-river bg-river-light text-river-deep"
                    : "border-sand-deep bg-card text-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <ol
            id="install-steps"
            role="tabpanel"
            aria-labelledby={`install-tab-${device}`}
            className="flex list-decimal flex-col gap-2 rounded-button bg-sand py-4 pl-10 pr-4 type-body marker:font-bold marker:text-river-deep"
          >
            {device === "android" ? (
              <>
                <li>Chrome-এ সাইটটি খুলুন।</li>
                <li>
                  উপরে ডানে <MenuDotsIcon className={cn(inlineIcon, "bg-card")} />
                  <span className="sr-only">তিন ফোঁটার মেনু</span> চাপুন।
                </li>
                <li>"অ্যাপ ইনস্টল করুন" বা "হোম স্ক্রিনে যোগ করুন" চাপুন।</li>
              </>
            ) : (
              <>
                <li>Safari-তে সাইটটি খুলুন।</li>
                <li>
                  নিচে শেয়ার বোতাম <ShareIcon className={cn(inlineIcon, "bg-card")} /> চাপুন।
                </li>
                <li>"হোম স্ক্রিনে যোগ করুন" চাপুন।</li>
                <li>"যোগ করুন" চাপুন।</li>
              </>
            )}
          </ol>
        </>
      )}
      <p className="type-small text-soft-ink">
        Lovable এর preview এর ভেতরে ইনস্টল হয় না; প্রকাশিত ঠিকানাটি সরাসরি খুলুন।
      </p>
    </section>
  );
}
