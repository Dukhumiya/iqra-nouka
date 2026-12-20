import { createFileRoute } from "@tanstack/react-router";
import { AboutPage, POLICY_DESCRIPTIONS, POLICY_TITLES } from "@/components/policy/pages";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () =>
    seo({
      title: pageTitle(POLICY_TITLES.about),
      description: POLICY_DESCRIPTIONS.about,
      path: "/about",
      image: OG_IMAGE,
    }),
  component: AboutPage,
});
