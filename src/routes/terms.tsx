import { createFileRoute } from "@tanstack/react-router";
import { TermsPage, POLICY_DESCRIPTIONS, POLICY_TITLES } from "@/components/policy/pages";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  head: () =>
    seo({
      title: pageTitle(POLICY_TITLES.terms),
      description: POLICY_DESCRIPTIONS.terms,
      path: "/terms",
      image: OG_IMAGE,
    }),
  component: TermsPage,
});
