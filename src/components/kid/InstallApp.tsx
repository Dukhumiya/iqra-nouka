import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { SITE } from "@/lib/site";
import { Button } from "./Button";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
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
    <section aria-label="অ্যাপ ইনস্টল" className="rounded-card bg-card p-5 shadow-soft">
      <h2 className="text-xl font-bold">অভিভাবকের জন্য: মোবাইলে রাখুন</h2>
      <p className="mt-1 type-body text-soft-ink">
        হোম স্ক্রিনে "{SITE.nameBn}" আইকন থেকে খুলতে পারবেন। ইন্টারনেট লাগবে।
      </p>
      {prompt && (
        <Button variant="secondary" className="mt-3" onClick={install} disabled={busy}>
          <Download aria-hidden className="size-5 shrink-0" />
          {busy ? "ইনস্টল খুলছে…" : "অ্যাপ ইনস্টল করুন"}
        </Button>
      )}
      <details className="mt-3 text-base">
        <summary className="flex min-h-16 cursor-pointer items-center rounded-lg font-bold focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40">
          ইনস্টল করার নিয়ম
        </summary>
        <div className="mt-2 space-y-3 text-soft-ink">
          <p>
            অ্যান্ড্রয়েড: Chrome-এ এই সাইট খুলুন। ⋮ মেনু থেকে “অ্যাপ ইনস্টল করুন” অথবা “হোম
            স্ক্রিনে যোগ করুন” বেছে নিন।
          </p>
          <p>
            আইফোন / আইপ্যাড: Safari-তে এই সাইট খুলুন। শেয়ার বোতাম → “হোম স্ক্রিনে যোগ করুন” → “যোগ
            করুন” চাপুন। “ওয়েব অ্যাপ হিসেবে খুলুন” থাকলে চালু রাখুন।
          </p>
          <p>
            এখানকার পূর্বরূপের বদলে প্রকাশিত সাইটটি সরাসরি ব্রাউজারে খুলুন। ব্রাউজারভেদে মেনুর নাম
            কিছুটা আলাদা হতে পারে।
          </p>
        </div>
      </details>
    </section>
  );
}
