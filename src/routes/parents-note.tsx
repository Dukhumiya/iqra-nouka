import { createFileRoute } from "@tanstack/react-router";
import { ParentsNotePage, POLICY_DESCRIPTIONS, POLICY_TITLES } from "@/components/policy/pages";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";

export const Route = createFileRoute("/parents-note")({
  head: () =>
    seo({
      title: pageTitle(POLICY_TITLES.parentsNote),
      description: POLICY_DESCRIPTIONS.parentsNote,
      path: "/parents-note",
      image: OG_IMAGE,
    }),
  component: ParentsNotePage,
});
