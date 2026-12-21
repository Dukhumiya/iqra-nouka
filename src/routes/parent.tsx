import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ParentGate } from "@/components/kid/ParentGate";
import { ParentDashboard } from "@/components/parent/ParentDashboard";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";

const TITLE = pageTitle("অভিভাবক");
const DESCRIPTION =
  "অভিভাবকের পাতা: শিশুর অগ্রগতি, শব্দ ও নড়াচড়ার পছন্দ, আর অ্যাপ ইনস্টল করার নিয়ম।";

export const Route = createFileRoute("/parent")({
  head: () =>
    seo({
      title: TITLE,
      description: DESCRIPTION,
      path: "/parent",
      image: OG_IMAGE,
      noindex: true,
    }),
  component: ParentPage,
});

function ParentPage() {
  // The gate closes again whenever the parent leaves this page.
  const [open, setOpen] = useState(false);
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-32 pt-5">
      {open ? <ParentDashboard /> : <ParentGate onOpen={() => setOpen(true)} />}
    </main>
  );
}
