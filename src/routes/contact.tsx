import { createFileRoute } from "@tanstack/react-router";
import { ContactPage, POLICY_DESCRIPTIONS, POLICY_TITLES } from "@/components/policy/pages";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () =>
    seo({
      title: pageTitle(POLICY_TITLES.contact),
      description: POLICY_DESCRIPTIONS.contact,
      path: "/contact",
      image: OG_IMAGE,
    }),
  component: ContactPage,
});
