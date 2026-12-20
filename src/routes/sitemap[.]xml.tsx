import { createFileRoute } from "@tanstack/react-router";
import { GAMES } from "@/games/registry";
import { sitemapXml } from "@/lib/sitemap";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(sitemapXml(GAMES), { headers: { "Content-Type": "application/xml" } }),
    },
  },
});
