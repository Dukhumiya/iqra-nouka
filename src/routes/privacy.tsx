import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage, POLICY_DESCRIPTIONS, POLICY_TITLES } from "@/components/policy/pages";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () =>
    seo({
      title: pageTitle(POLICY_TITLES.privacy),
      description: POLICY_DESCRIPTIONS.privacy,
      path: "/privacy",
      image: OG_IMAGE,
    }),
  component: PrivacyPage,
});
